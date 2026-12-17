import type { MediaKeyId } from '../../domain/value_objects/media_key';
// Marks beyond this many titles forget the oldest.
export const unreadableCapacity = 1000;

// Bound duplicate diagnostics by key. Title recovery separately protects each
// provisional instance as long as a view or lookup can still use it.
export interface UnreadableTitles {
  // Returns true when the title was not marked yet.
  mark(id: MediaKeyId): boolean;
  readable(id: MediaKeyId): void;
  has(id: MediaKeyId): boolean;
  clear(): void;
}

export function createUnreadableTitles(capacity = unreadableCapacity): UnreadableTitles {
  const marks = new Set<MediaKeyId>();
  return {
    mark(id) {
      if (marks.has(id)) return false;
      marks.add(id);
      const oldest = marks.values().next();
      if (marks.size > capacity && !oldest.done) marks.delete(oldest.value);
      return true;
    },
    readable(id) { marks.delete(id); },
    has: id => marks.has(id),
    clear() { marks.clear(); },
  };
}
