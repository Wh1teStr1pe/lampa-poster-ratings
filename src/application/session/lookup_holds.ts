import { mediaKeyId, type MediaKey, type MediaKeyId } from '../../domain/value_objects/media_key';

// A visible poster may still be waiting for its delay when a different subscriber
// starts a lookup. This hold keeps that work alive without starting any work.
export function createLookupHolds(onEmpty: (id: MediaKeyId) => void) {
  const groups = new Map<MediaKeyId, Set<() => void>>();
  return {
    hold(media: MediaKey) {
      const id = mediaKeyId(media);
      const group = groups.get(id) ?? new Set<() => void>();
      groups.set(id, group);
      const release = () => {
        if (!group.delete(release) || group.size || groups.get(id) !== group) return;
        groups.delete(id);
        onEmpty(id);
      };
      group.add(release);
      return release;
    },
    has: (id: MediaKeyId) => groups.has(id),
    clear() { groups.clear(); },
  };
}
