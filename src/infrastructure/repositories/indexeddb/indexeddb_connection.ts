import { RatingsStorageError } from '../../../application/ports/repositories/title_repository';
import { databaseName, databaseVersionAfterUpgrades, ratingsStore, upgrades } from './schema/ratings_v1';

const storageBudgetMs = 500;

// Opens the database once, reopens after an unexpected close, and runs one-request
// transactions within a time budget. Every failure becomes a RatingsStorageError.
export function indexedDbConnection(factory: IDBFactory | undefined) {
  let connection: Promise<IDBDatabase> | undefined;

  function open(): Promise<IDBDatabase> {
    if (!factory) return Promise.reject(new RatingsStorageError('unavailable'));
    if (connection) return connection;
    let request: IDBOpenDBRequest;
    try { request = factory.open(databaseName, databaseVersionAfterUpgrades); }
    catch (error) { return Promise.reject(new RatingsStorageError('unavailable', error)); }
    connection = new Promise<IDBDatabase>((resolve, reject) => {
      const stalled = () => reject(new RatingsStorageError('timeout'));
      const timer = setTimeout(stalled, storageBudgetMs);
      request.onupgradeneeded = event => {
        for (const step of upgrades.slice(event.oldVersion)) step(request.result);
      };
      request.onerror = () => {
        clearTimeout(timer);
        connection = undefined;
        reject(new RatingsStorageError('unavailable', request.error));
      };
      request.onblocked = stalled;
      request.onsuccess = () => {
        clearTimeout(timer);
        const db = request.result;
        // An open queued behind another connection can succeed after callers fell back to memory.
        const ready = Promise.resolve(db);
        connection = ready;
        const forget = () => { if (connection === ready) connection = undefined; };
        db.onclose = forget;
        db.onversionchange = () => { db.close(); forget(); };
        resolve(db);
      };
    });
    return connection;
  }

  async function transact<T>(mode: IDBTransactionMode, start: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
    const db = await open();
    return new Promise<T>((resolve, reject) => {
      let tx: IDBTransaction;
      let request: IDBRequest<T>;
      try {
        tx = db.transaction(ratingsStore, mode);
        request = start(tx.objectStore(ratingsStore));
      } catch (error) { return reject(new RatingsStorageError('unavailable', error)); }
      const timer = setTimeout(() => {
        try { tx.abort(); }
        catch { return; } // The transaction already finished; its completion event supplies the result.
        reject(new RatingsStorageError('timeout'));
      }, storageBudgetMs);
      tx.oncomplete = () => { clearTimeout(timer); resolve(request.result); };
      tx.onabort = () => { clearTimeout(timer); reject(new RatingsStorageError('aborted', tx.error)); };
    });
  }

  return { transact };
}
