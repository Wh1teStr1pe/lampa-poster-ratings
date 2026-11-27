import type { CacheEntry, RatingsRepository } from '../../../application/ports/ratings_repository';
import { createVersionOne, databaseName, databaseVersion, decodeEntry, encodeEntry, ratingsStore } from './schema/ratings_v1';

export function indexedDbRatings(factory: IDBFactory | undefined): RatingsRepository {
  let connection: Promise<IDBDatabase> | undefined;

  function open(): Promise<IDBDatabase> {
    if (!factory) return Promise.reject(new Error('IndexedDB unavailable'));
    return connection ??= new Promise<IDBDatabase>((resolve, reject) => {
      const request = factory.open(databaseName, databaseVersion);
      request.onupgradeneeded = () => createVersionOne(request.result);
      request.onerror = () => reject(request.error);
      request.onblocked = () => reject(new Error('IndexedDB blocked'));
      request.onsuccess = () => {
        const db = request.result;
        db.onversionchange = () => { db.close(); connection = undefined; };
        resolve(db);
      };
    }).catch(error => { connection = undefined; throw error; });
  }

  async function change(action: (store: IDBObjectStore) => void) {
    const db = await open();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(ratingsStore, 'readwrite');
      tx.oncomplete = () => resolve();
      tx.onabort = () => reject(tx.error);
      action(tx.objectStore(ratingsStore));
    });
  }

  return {
    async read(key) {
      const db = await open();
      return new Promise<CacheEntry | null>((resolve, reject) => {
        const request = db.transaction(ratingsStore).objectStore(ratingsStore).get(key);
        request.onerror = () => reject(request.error);
        request.onsuccess = () => resolve(decodeEntry(request.result));
      });
    },
    write: (key, entry) => change(store => store.put(encodeEntry(entry), key)),
    clear: () => change(store => store.clear()),
  };
}
