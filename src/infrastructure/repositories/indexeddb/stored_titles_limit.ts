import { expiresIndex } from './schema/ratings_v1';

export const maxStoredTitles = 10_000;

// Within the current write transaction, deletes the earliest-expiring titles above the
// limit, never the one being written. Rows missing from the index still count.
export function evictExcess(store: IDBObjectStore, keep: IDBValidKey, limit = maxStoredTitles) {
  const count = store.count();
  count.onsuccess = () => {
    const excess = count.result - limit;
    if (excess <= 0) return;
    const oldest = store.index(expiresIndex).getAllKeys(undefined, excess + 1);
    oldest.onsuccess = () => {
      const victims = oldest.result.filter(id => id !== keep).slice(0, excess);
      for (const victim of victims) store.delete(victim);
      const remaining = excess - victims.length;
      if (remaining <= 0) return;
      const unindexed = store.getAllKeys(undefined, remaining + 1);
      unindexed.onsuccess = () => {
        for (const victim of unindexed.result.filter(id => id !== keep).slice(0, remaining)) store.delete(victim);
      };
    };
  };
}
