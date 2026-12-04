import type { RatedTitle } from '../../domain/entities/rated_title';
import { mediaKeyId, type MediaKey } from '../../domain/value_objects/media_key';
import type { Diagnostics } from '../ports/diagnostics';
import { RatingsStorageError, type RatedTitleRepository } from '../ports/title_repository';
import type { CacheEpoch } from './cache_epoch';

export const memoryCapacity = 1000;

const unavailable = { status: 'unavailable' } as const;

// The single writer of rated titles: an identity map over the repository that
// orders persistent mutations and resets.
export interface TitleStore {
  peek(key: MediaKey): RatedTitle | undefined;
  // Null when the title is absent, its record is unreadable, or a reset intervened.
  load(key: MediaKey): Promise<RatedTitle | null>;
  save(title: RatedTitle): void;
  clear(): Promise<void>;
}

function failureCode(error: unknown) {
  return error instanceof RatingsStorageError ? error.code() : 'ratings_storage.failed';
}

export function createTitleStore(repository: RatedTitleRepository, epoch: CacheEpoch, diagnostics: Diagnostics): TitleStore {
  const memory = new Map<string, RatedTitle>();
  const reads = new Map<string, Promise<RatedTitle | null>>();
  const writes = new Map<string, Promise<void>>();
  // Titles whose stored record could not be read stay in memory only, so a fallback
  // built without that record cannot replace it. Eviction forgets the mark and the
  // next load reads storage again.
  const unread = new Set<string>();
  let mutations: Promise<void> = Promise.resolve();
  let reset = mutations;

  function remember(id: string, title: RatedTitle) {
    memory.delete(id);
    memory.set(id, title);
    const oldest = memory.keys().next();
    if (memory.size > memoryCapacity && !oldest.done) {
      memory.delete(oldest.value);
      unread.delete(oldest.value);
    }
  }

  function enqueue(action: () => Promise<void>) {
    const result = mutations.then(action);
    // A failed operation must not block later operations or hide its own error.
    mutations = result.catch(() => {});
    return result;
  }

  return {
    peek: key => memory.get(mediaKeyId(key)),
    load(key) {
      const id = mediaKeyId(key);
      const hit = memory.get(id);
      if (hit) return Promise.resolve(hit);
      const pending = reads.get(id);
      if (pending) return pending;
      const ticket = epoch.ticket();
      const result = (writes.get(id) ?? reset).then(() => repository.find(key)).catch(() => unavailable).then(found => {
        if (!ticket.valid()) return null;
        if (reads.get(id) !== result) return memory.get(id) ?? null;
        reads.delete(id);
        if (found.status === 'unavailable') {
          if (!unread.has(id)) diagnostics.report({ code: 'ratings_storage.read_unavailable' });
          unread.add(id);
        } else unread.delete(id);
        if (found.status !== 'found') return null;
        remember(id, found.title);
        return found.title;
      });
      reads.set(id, result);
      return result;
    },
    save(title) {
      const id = mediaKeyId(title.key);
      reads.delete(id);
      remember(id, title);
      if (unread.has(id)) return;
      // Background persistence is best effort; memory remains usable offline.
      enqueue(() => repository.save(title)).catch(error => diagnostics.report({ code: failureCode(error) }));
      const settled = mutations;
      writes.set(id, settled);
      void settled.then(() => { if (writes.get(id) === settled) writes.delete(id); });
    },
    clear() {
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
