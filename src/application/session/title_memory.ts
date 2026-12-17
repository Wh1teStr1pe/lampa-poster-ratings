import type { MediaKeyId } from '../../domain/value_objects/media_key';
import type { RatedTitle } from '../../domain/entities/rated_title';
import type { Cancel } from '../ports/system/cancel';
import type { Records } from '../ports/system/query_engine';

export const memoryCapacity = 1000;
export interface TitleMemory {
  get(id: MediaKeyId): RatedTitle | undefined;
  put(id: MediaKeyId, title: RatedTitle): void;
  hold(id: MediaKeyId): Cancel;
  clear(): void;
}

// The index contains only eviction metadata. Records are owned exclusively by the adapter.
export function createTitleMemory(records: Records<MediaKeyId, RatedTitle>, capacity = memoryCapacity): TitleMemory {
  const age = new Set<MediaKeyId>(),
    holds = new Map<MediaKeyId, number>();
  function trim(keep?: MediaKeyId) {
    if (age.size <= capacity) return;
    for (const id of age) {
      if (id === keep || holds.has(id)) continue;
      records.remove(id);
      age.delete(id);
      if (age.size <= capacity) break;
    }
  }
  return {
    get: id => records.get(id),
    put(id, value) {
      records.put(id, value);
      age.delete(id);
      age.add(id);
      trim(id);
    },
    hold(id) {
      let open = true;
      holds.set(id, (holds.get(id) ?? 0) + 1);
      return () => {
        if (!open) return;
        open = false;
        const n = (holds.get(id) ?? 1) - 1;
        if (n) holds.set(id, n);
        else holds.delete(id);
        trim();
      };
    },
    clear() {
      age.clear();
      records.clear();
    },
  };
}
