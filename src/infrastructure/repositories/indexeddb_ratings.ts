import type { CacheEntry, RatingsRepository } from '../../application/ports/ratings_repository';
import { score } from '../../domain/value_objects/ratings';

export function indexedDbRatings(factory: IDBFactory | undefined): RatingsRepository {
  let connection: Promise<IDBDatabase> | undefined;

  function open(): Promise<IDBDatabase> {
    if (!factory) return Promise.reject(new Error('IndexedDB unavailable'));
    return connection ??= new Promise<IDBDatabase>((resolve, reject) => {
      const request = factory.open('lampa-poster-ratings', 1);
      request.onupgradeneeded = () => {
        request.result.createObjectStore('ratings').createIndex('expires', 'expires');
      };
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
      const tx = db.transaction('ratings', 'readwrite');
      tx.oncomplete = () => resolve();
      tx.onabort = () => reject(tx.error);
      action(tx.objectStore('ratings'));
    });
  }

  return {
    async read(key) {
      const db = await open();
      return new Promise<CacheEntry | null>((resolve, reject) => {
        const request = db.transaction('ratings').objectStore('ratings').get(key);
        request.onerror = () => reject(request.error);
        request.onsuccess = () => {
          const raw: unknown = request.result;
          if (!raw || typeof raw !== 'object' || !('expires' in raw) ||
              typeof raw.expires !== 'number' || !Number.isFinite(raw.expires)) return resolve(null);
          resolve({ expires: raw.expires, imdb: score('imdb' in raw && raw.imdb), kp: score('kp' in raw && raw.kp) });
        };
      });
    },
    write: (key, entry) => change(store => store.put(entry, key)),
    clear: () => change(store => store.clear()),
  };
}
