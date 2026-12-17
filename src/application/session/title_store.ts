import { RequestError, type Requests } from '../ports/system/query_engine';
import type { OpenChannel } from '../ports/system/channel';
import { RatedTitle } from '../../domain/entities/rated_title';
import { mediaKeyId, type MediaKey, type MediaKeyId } from '../../domain/value_objects/media_key';
import type { TitleStore } from './title_roles';
import type { Diagnostics } from '../ports/system/diagnostics';
import { diagnosticFor } from './diagnostic_events';
import type { RatedTitleRepository, TitleReadResult } from '../ports/repositories/title_repository';
import type { EpochTickets } from './cache_epoch';
import type { PersistenceOrder } from './persistence_order';
import type { TitleMemory } from './title_memory';
import { createTitleRecovery } from './title_recovery';
import { createTitleUpdates } from './title_updates';
import type { UnreadableTitles } from './unreadable_titles';

interface TitleStoreParts {
  readonly reads: Requests<MediaKeyId, RatedTitle | null>;
  readonly openChannel: OpenChannel;
  readonly repository: RatedTitleRepository;
  readonly epoch: EpochTickets;
  readonly memory: TitleMemory;
  readonly unreadable: UnreadableTitles;
  readonly order: PersistenceOrder;
  readonly diagnostics: Diagnostics;
}

const unavailable: TitleReadResult = Object.freeze({ status: 'unavailable' });

// The single writer of rated titles: coalesces reads, keeps titles in memory and
// persists them in order, holding back writes over records it could not read.
export function createTitleStore(parts: TitleStoreParts): TitleStore {
  const { repository, epoch, memory, unreadable, order, diagnostics } = parts;
  const updates = createTitleUpdates(memory, diagnostics, parts.openChannel);
  const { reads } = parts;

  const recovery = createTitleRecovery(unreadable);
  const current = (key: MediaKey) => memory.get(mediaKeyId(key));

  function save(title: RatedTitle) {
    const id = mediaKeyId(title.key);
    memory.put(id, title);
    if (recovery.canSave(id, title)) {
      reads.cancel(id);
      order.write(id, () => repository.save(title))
        .catch(error => diagnostics.report(diagnosticFor(error, 'ratings_storage.failed')));
    }
    updates.publish(id, title.ratings);
  }

  function load(key: MediaKey): Promise<RatedTitle | null> {
    const id = mediaKeyId(key);
    const local = current(key);
    if (local && !recovery.needsRead(id, local)) return Promise.resolve(local);
    const ticket = epoch.ticket();
    return reads.run(id, async onStop => {
      let stopped = false;
      onStop(() => { stopped = true; });
      await order.readable(id);
      if (stopped || !ticket.valid()) return null;
      diagnostics.measure?.('diskReads');
      const found = await repository.find(key).catch(() => unavailable);
      if (stopped || !ticket.valid()) return null;
      if (found.status === 'unavailable') {
        if (unreadable.mark(id)) diagnostics.report({ code: 'ratings_storage.read_unavailable' });
        return null;
      }
      if (found.status === 'found') diagnostics.measure?.('diskHits');
      const title = found.status === 'found' ? found.title : RatedTitle.unseen(key);
      recovery.recovered(id, title, current(key) ?? local);
      memory.put(id, title);
      return title;
    }).catch((failure: unknown) => {
      if (!(failure instanceof RequestError && failure.kind === 'cancelled') && unreadable.mark(id)) {
        diagnostics.report({ code: 'ratings_storage.read_unavailable' });
      }
      return ticket.valid() ? current(key) ?? null : null;
    });
  }

  async function acquire(key: MediaKey) {
    const ticket = epoch.ticket();
    const stored = await load(key);
    const known = current(key) ?? stored;
    if (known) return known;
    const title = RatedTitle.unseen(key);
    recovery.protect(title);
    if (ticket.valid()) memory.put(mediaKeyId(key), title);
    return title;
  }

  return {
    peek: current, current, load, acquire, save,
    needsRecovery: key => recovery.needsRead(mediaKeyId(key), current(key)),
    finishRecovery(title) {
      const status = recovery.finish(title);
      if (status === 'merged') save(title);
      else if (status === 'restored') updates.publish(mediaKeyId(title.key), title.ratings);
    },
    hold: updates.hold.bind(updates),
    clear() {
      memory.clear();
      reads.clear();
      updates.clear();
      unreadable.clear();
      return order.reset(() => repository.clear());
    },
  };
}
