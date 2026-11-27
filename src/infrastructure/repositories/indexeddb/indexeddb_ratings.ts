import type { RatingsRepository } from '../../../application/ports/ratings_repository';
import { createVersionOne, databaseName, databaseVersion, decodeEntry, encodeEntry, ratingsStore } from './schema/ratings_v1';

const maxTitles = 10_000;
const storageBudgetMs = 500;

export function indexedDbRatings(factory: IDBFactory | undefined): RatingsRepository {
  let connection: Promise<IDBDatabase> | undefined;

  function open(): Promise<IDBDatabase> {
    if (!factory) return Promise.reject(new Error('IndexedDB unavailable'));
    if (connection) return connection;
    const request = factory.open(databaseName, databaseVersion);
    connection = new Promise<IDBDatabase>((resolve, reject) => {
      const unavailable = () => reject(new Error('IndexedDB open unavailable'));
      const timer = setTimeout(unavailable, storageBudgetMs);
      request.onupgradeneeded = () => createVersionOne(request.result);
      request.onerror = () => {
        clearTimeout(timer);
        connection = undefined;
        reject(request.error);
      };
      request.onblocked = unavailable;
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
      const tx = db.transaction(ratingsStore, mode);
      const request = start(tx.objectStore(ratingsStore));
      const timer = setTimeout(() => {
        try { tx.abort(); }
        catch { return; } // The transaction already finished; its completion event supplies the result.
        reject(new Error('IndexedDB transaction timed out'));
      }, storageBudgetMs);
      tx.oncomplete = () => { clearTimeout(timer); resolve(request.result); };
      tx.onabort = () => { clearTimeout(timer); reject(tx.error ?? new Error('IndexedDB transaction aborted')); };
    });
  }

  return {
    async read(key) { return decodeEntry(await transact('readonly', store => store.get(key))); },
    async write(key, entry) {
      await transact('readwrite', store => {
        const put = store.put(encodeEntry(entry), key);
        const count = store.count();
        count.onsuccess = () => {
          const excess = count.result - maxTitles;
          if (excess <= 0) return;
          const oldest = store.index('expires').getAllKeys(undefined, excess + 1);
          oldest.onsuccess = () => {
            const victims = oldest.result.filter(id => id !== key).slice(0, excess);
            for (const victim of victims) store.delete(victim);
            const remaining = excess - victims.length;
            if (remaining > 0) {
              // Rows without an indexed expiry still occupy space in the object store.
              const unindexed = store.getAllKeys(undefined, remaining + 1);
              unindexed.onsuccess = () => {
                for (const victim of unindexed.result.filter(id => id !== key).slice(0, remaining)) store.delete(victim);
              };
            }
          };
        };
        return put;
      });
    },
    async clear() { await transact('readwrite', store => store.clear()); },
  };
}
