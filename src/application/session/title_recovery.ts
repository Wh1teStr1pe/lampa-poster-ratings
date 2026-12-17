import type { RatedTitle } from '../../domain/entities/rated_title';
import type { MediaKeyId } from '../../domain/value_objects/media_key';
import type { UnreadableTitles } from './unreadable_titles';

// Protection follows the instance through memory eviction and diagnostic mark
// eviction. A pending lookup can keep a title alive without pinning its key.
export function createTitleRecovery(unreadable: UnreadableTitles) {
  const state = new WeakMap<RatedTitle, 'provisional' | 'merged' | 'restored'>();

  function protect(title: RatedTitle) {
    state.set(title, 'provisional');
  }

  return {
    protect,
    needsRead(id: MediaKeyId, title: RatedTitle | undefined) {
      return title ? state.get(title) === 'provisional' : unreadable.has(id);
    },
    canSave(id: MediaKeyId, title: RatedTitle) {
      if (unreadable.has(id)) protect(title);
      if (state.get(title) === 'provisional') return false;
      state.delete(title);
      return true;
    },
    recovered(id: MediaKeyId, title: RatedTitle, previous: RatedTitle | undefined) {
      unreadable.readable(id);
      if (!previous) return;
      const changes = previous.changes();
      if (changes) title.reconcile(changes);
      state.set(title, changes ? 'merged' : 'restored');
    },
    // The observing card may have a newer score. Publish only after applying it.
    finish(title: RatedTitle) {
      const status = state.get(title);
      if (status === 'merged' || status === 'restored') {
        state.delete(title);
        return status;
      }
      return null;
    },
  };
}
