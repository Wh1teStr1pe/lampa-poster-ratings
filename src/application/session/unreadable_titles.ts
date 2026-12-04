import { memoryCapacity } from './title_memory';

// Titles whose stored record could not be read. Their writes are held back so a title
// built without that record cannot replace it. Only a successful read or a reset clears
// a mark; the oldest marks are forgotten beyond the capacity.
export interface UnreadableTitles {
  // Returns true when the title was not marked yet.
  mark(id: string): boolean;
  readable(id: string): void;
  has(id: string): boolean;
  clear(): void;
}

export function createUnreadableTitles(capacity = memoryCapacity): UnreadableTitles {
  const marks = new Set<string>();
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
