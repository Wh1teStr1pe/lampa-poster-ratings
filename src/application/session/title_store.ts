import { RatedTitle } from '../../domain/entities/rated_title';
import { mediaKeyId, type MediaKey } from '../../domain/value_objects/media_key';
import type { Cancel } from '../ports/system/cancel';
import { diagnosticFor, type Diagnostics } from '../ports/system/diagnostics';
import type { RatedTitleRepository, TitleReadResult } from '../ports/repositories/title_repository';
import type { EpochTickets } from './cache_epoch';
import type { PersistenceOrder } from './persistence_order';
import type { TitleMemory } from './title_memory';
import type { UnreadableTitles } from './unreadable_titles';

// Roles of the title store. Each collaborator receives only the role it needs.
export interface TitleLookup {
  peek(key: MediaKey): RatedTitle | undefined;
}

// A visible view keeps its title in memory until it releases the hold.
export interface TitleHolds {
  hold(key: MediaKey): Cancel;
}

export interface TitleRecords extends TitleLookup {
  // An unseen title when storage has no record, so the next load needs no read.
  // Null when the record is unreadable or a reset intervened.
  load(key: MediaKey): Promise<RatedTitle | null>;
  save(title: RatedTitle): void;
}

export interface TitleReset {
  clear(): Promise<void>;
}

export type TitleStore = TitleRecords & TitleHolds & TitleReset;

export interface TitleStoreParts {
  readonly repository: RatedTitleRepository;
  readonly epoch: EpochTickets;
  readonly memory: TitleMemory;
  readonly unreadable: UnreadableTitles;
  readonly order: PersistenceOrder;
  readonly diagnostics: Diagnostics;
}

const unavailable: TitleReadResult = { status: 'unavailable' };

// The single writer of rated titles: coalesces reads, keeps titles in memory and
// persists them in order, holding back writes over records it could not read.
export function createTitleStore(parts: TitleStoreParts): TitleStore {
  const { repository, epoch, memory, unreadable, order, diagnostics } = parts;
  const reads = new Map<string, Promise<RatedTitle | null>>();

  function recordRead(id: string, found: TitleReadResult) {
    if (found.status !== 'unavailable') unreadable.readable(id);
    else if (unreadable.mark(id)) diagnostics.report({ code: 'ratings_storage.read_unavailable' });
  }

  return {
    peek: key => memory.get(mediaKeyId(key)),
    hold: key => memory.hold(mediaKeyId(key)),
    load(key) {
      const id = mediaKeyId(key);
      const hit = memory.get(id);
      if (hit) return Promise.resolve(hit);
      const pending = reads.get(id);
      if (pending) return pending;
      const ticket = epoch.ticket();
      const result = order.readable(id).then(() => repository.find(key)).catch(() => unavailable).then(found => {
        if (!ticket.valid()) return null;
        if (reads.get(id) !== result) return memory.get(id) ?? null;
        reads.delete(id);
        recordRead(id, found);
        if (found.status === 'unavailable') return null;
        const title = found.status === 'found' ? found.title : RatedTitle.unseen(key);
        memory.put(id, title);
        return title;
      });
      reads.set(id, result);
      return result;
    },
    save(title) {
      const id = mediaKeyId(title.key);
      reads.delete(id);
      memory.put(id, title);
      if (unreadable.has(id)) return;
      // Background persistence is best effort; memory remains usable offline.
      order.write(id, () => repository.save(title))
        .catch(error => diagnostics.report(diagnosticFor(error, 'ratings_storage.failed')));
    },
    clear() {
      memory.clear();
      reads.clear();
      unreadable.clear();
      return order.reset(() => repository.clear());
    },
  };
}
