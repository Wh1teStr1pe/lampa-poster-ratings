import type { CacheEntry, RatingsRepository } from '../ports/ratings_repository';

export function createRatingsCache(repository: RatingsRepository) {
  const memory = new Map<string, CacheEntry>();
  const reads = new Map<string, Promise<CacheEntry | null>>();
  let mutations: Promise<void> = Promise.resolve();
  let generation = 0;

  function remember(key: string, entry: CacheEntry) {
    memory.delete(key);
    memory.set(key, entry);
    const oldest = memory.keys().next();
    if (memory.size > 1000 && !oldest.done) memory.delete(oldest.value);
  }

  function enqueue(action: () => Promise<void>) {
    const result = mutations.then(action);
    // A failed operation must not block later operations or hide its own error.
    mutations = result.catch(() => {});
    return result;
  }

  function read(key: string) {
    const hit = memory.get(key);
    if (hit) return Promise.resolve(hit);
    const pending = reads.get(key);
    if (pending) return pending;
    const version = generation;
    const result = mutations.then(() => repository.read(key)).catch(() => null).then(entry => {
      if (version !== generation) return null;
      if (reads.get(key) !== result) return memory.get(key) ?? null;
      if (entry) remember(key, entry);
      reads.delete(key);
      return entry;
    });
    reads.set(key, result);
    return result;
  }

  return {
    peek: (key: string) => memory.get(key),
    read,
    write(key: string, entry: CacheEntry) {
      reads.delete(key);
      remember(key, entry);
      // Background persistence is best effort; memory remains usable offline.
      void enqueue(() => repository.write(key, entry)).catch(() => {});
    },
    clear() {
      generation++;
      memory.clear();
      reads.clear();
      return enqueue(() => repository.clear());
    },
  };
}
