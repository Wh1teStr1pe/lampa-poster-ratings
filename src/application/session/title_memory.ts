import type { RatedTitle } from '../../domain/entities/rated_title';
import type { Cancel } from '../ports/cancel';

export const memoryCapacity = 1000;

// Recently used titles by media key ID. Beyond the capacity the least recently stored
// title leaves first, unless a visible view holds it.
export interface TitleMemory {
  get(id: string): RatedTitle | undefined;
  put(id: string, title: RatedTitle): void;
  hold(id: string): Cancel;
  clear(): void;
}

export function createTitleMemory(capacity = memoryCapacity): TitleMemory {
  const titles = new Map<string, RatedTitle>();
  const holds = new Map<string, number>();

  function evict() {
    for (const id of titles.keys()) {
      if (titles.size <= capacity) return;
      if (!holds.has(id)) titles.delete(id);
    }
  }

  return {
    get: id => titles.get(id),
    put(id, title) {
      titles.delete(id);
      titles.set(id, title);
      evict();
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
