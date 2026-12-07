import type { MediaKeyId } from '../../domain/value_objects/media_key';
import type { RatedTitle } from '../../domain/entities/rated_title';
import type { Cancel } from '../ports/system/cancel';

export const memoryCapacity = 1000;

// Recently used titles by media key ID. Beyond the capacity the least recently stored
// title leaves first, unless a visible view holds it. The title just stored never leaves
// at once; while views hold the older titles, memory may exceed its capacity.
export interface TitleMemory {
  get(id: MediaKeyId): RatedTitle | undefined;
  put(id: MediaKeyId, title: RatedTitle): void;
  hold(id: MediaKeyId): Cancel;
  clear(): void;
}

export function createTitleMemory(capacity = memoryCapacity): TitleMemory {
  const titles = new Map<MediaKeyId, RatedTitle>();
  const holds = new Map<MediaKeyId, number>();

  function evict(keep?: MediaKeyId) {
    for (const id of titles.keys()) {
      if (titles.size <= capacity) return;
      if (id !== keep && !holds.has(id)) titles.delete(id);
    }
  }

  return {
    get: id => titles.get(id),
    put(id, title) {
      titles.delete(id);
      titles.set(id, title);
      evict(id);
    },
    hold(id) {
      holds.set(id, (holds.get(id) ?? 0) + 1);
      let held = true;
      return () => {
        if (!held) return;
        held = false;
        const count = (holds.get(id) ?? 1) - 1;
        if (count > 0) holds.set(id, count);
        else holds.delete(id);
        evict();
      };
    },
    clear() { titles.clear(); },
  };
}
