import type { MediaKeyId } from '../../domain/value_objects/media_key';
// Orders persistent mutations: writes and resets run one after another, and a read of
// a title waits for pending writes of that title and for resets.
export interface PersistenceOrder {
  // Resolves when a read of this title may start.
  readable(id: MediaKeyId): Promise<void>;
  write(id: MediaKeyId, action: () => Promise<void>): Promise<void>;
  reset(action: () => Promise<void>): Promise<void>;
}

export function createPersistenceOrder(): PersistenceOrder {
  const writes = new Map<MediaKeyId, Promise<void>>();
  let mutations: Promise<void> = Promise.resolve();
  let resetDone = mutations;

  function enqueue(action: () => Promise<void>) {
    const result = mutations.then(action);
    // A failed operation must not block later operations or hide its own error.
    mutations = result.catch(() => {});
    return result;
  }

  return {
    readable: id => writes.get(id) ?? resetDone,
    write(id, action) {
      const result = enqueue(action);
      const settled = mutations;
      writes.set(id, settled);
      void settled.then(() => { if (writes.get(id) === settled) writes.delete(id); });
      return result;
    },
    reset(action) {
      writes.clear();
      const result = enqueue(action);
      resetDone = mutations;
      return result;
    },
  };
}
