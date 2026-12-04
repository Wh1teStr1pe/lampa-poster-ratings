import type { CacheEntry, RatingsRepository } from '../ports/ratings_repository';

export function createRatingsCache(repository: RatingsRepository) {
  const memory = new Map<string, CacheEntry>();
  const reads = new Map<string, Promise<CacheEntry | null>>();
  let mutations: Promise<void> = Promise.resolve();
  const writes = new Map<string, Promise<void>>();
  // Keys whose stored record could not be read. Their memory entries are not written back,
  // so a fallback built without the stored record cannot replace it.
  const unread = new Set<string>();
  let reset = mutations;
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
    const result = (writes.get(key) ?? reset).then(() => repository.read(key)).then(
      entry => ({ entry, readable: true }),
      () => ({ entry: null, readable: false }),
    ).then(({ entry, readable }) => {
      if (version !== generation) return null;
      if (reads.get(key) !== result) return memory.get(key) ?? null;
      if (readable) unread.delete(key);
      else unread.add(key);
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
      if (unread.has(key)) return;
      // Background persistence is best effort; memory remains usable offline.
      enqueue(() => repository.write(key, entry));
      const settled = mutations;
      writes.set(key, settled);
      void settled.then(() => { if (writes.get(key) === settled) writes.delete(key); });
    },
    clear() {
      generation++;
      memory.clear();
      reads.clear();
      writes.clear();
      unread.clear();
      const result = enqueue(() => repository.clear());
      reset = mutations;
      return result;
    },
  };
}
