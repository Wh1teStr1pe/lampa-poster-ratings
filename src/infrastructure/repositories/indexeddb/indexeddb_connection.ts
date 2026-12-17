import { RatingsStorageError } from '../../../application/ports/repositories/title_repository';
import { databaseName, databaseVersionAfterUpgrades, ratingsStore, upgrades } from './schema/ratings_v1';

const storageBudgetMs = 500;

// Opens the database once, reopens after an unexpected close, and runs one-request
// transactions within a time budget. Every failure becomes a RatingsStorageError.
export function indexedDbConnection(factory: IDBFactory | undefined) {
  let pending = 0;
  let connection: Promise<IDBDatabase> | undefined;

  function open(): Promise<IDBDatabase> {
    if (!factory) return Promise.reject(new RatingsStorageError('unavailable'));
    if (connection) return connection;
    // Open cannot be cancelled. Bound outstanding opens even when the host never replies.
    if (pending >= 2) return Promise.reject(new RatingsStorageError('timeout'));
    let request: IDBOpenDBRequest;
    try { request = factory.open(databaseName, databaseVersionAfterUpgrades); }
    catch (error) { return Promise.reject(new RatingsStorageError('unavailable', error)); }
    pending++;
    const opening = new Promise<IDBDatabase>((resolve, reject) => {
      const stalled = () => {
        if (connection === opening) connection = undefined;
        reject(new RatingsStorageError('timeout'));
      };
      const timer = setTimeout(stalled, storageBudgetMs);
      request.onupgradeneeded = event => {
        for (const step of upgrades.slice(event.oldVersion)) step(request.result);
      };
      request.onerror = () => {
        clearTimeout(timer);
        pending--;
        if (connection === opening) connection = undefined;
        reject(new RatingsStorageError('unavailable', request.error));
      };
      request.onblocked = () => {
        clearTimeout(timer);
        // Keep the blocked request as the sole opener until the other tab releases it.
        reject(new RatingsStorageError('timeout'));
      };
      request.onsuccess = () => {
        clearTimeout(timer);
        pending--;
        const db = request.result;
        if (connection !== opening && connection) { db.close(); return; }
        // An open queued behind another connection can succeed after callers fell back to memory.
        const ready = Promise.resolve(db);
        connection = ready;
        const forget = () => { if (connection === ready) connection = undefined; };
        db.onclose = forget;
        db.onversionchange = () => { db.close(); forget(); };
        resolve(db);
      };
    });
    connection = opening;
    return opening;
  }

  async function transact<T>(mode: IDBTransactionMode, start: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
    const db = await open();
    return new Promise<T>((resolve, reject) => {
      let tx: IDBTransaction;
      let request: IDBRequest<T>;
      try {
        tx = db.transaction(ratingsStore, mode);
        try { request = start(tx.objectStore(ratingsStore)); }
        catch (error) {
          // A put may already have been scheduled before an eviction step failed.
          try { tx.abort(); } catch { /* Preserve the original storage error. */ }
          throw error;
        }
      } catch (error) { return reject(new RatingsStorageError('unavailable', error)); }
      let timer = setTimeout(() => {
        try { tx.abort(); }
        catch (error) {
          // A finished transaction can still have a completion event queued.
          if (error instanceof DOMException && error.name === 'InvalidStateError') {
            timer = setTimeout(() => reject(new RatingsStorageError('timeout')), storageBudgetMs);
            return;
          }
        }
        reject(new RatingsStorageError('timeout'));
      }, storageBudgetMs);
      tx.oncomplete = () => { clearTimeout(timer); resolve(request.result); };
      tx.onabort = () => { clearTimeout(timer); reject(new RatingsStorageError('aborted', tx.error)); };
    });
  }

  return { transact };
}
