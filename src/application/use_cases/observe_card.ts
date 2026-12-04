import { RatedTitle } from '../../domain/entities/rated_title';
import type { MediaKey } from '../../domain/value_objects/media_key';
import type { Ratings } from '../../domain/value_objects/ratings';
import type { RatingsPolicy } from '../../domain/value_objects/ratings_policy';
import type { Clock } from '../ports/clock';
import type { CacheEpoch } from '../session/cache_epoch';
import type { TitleStore } from '../session/title_store';

// Loads a title and records the scores its card shows. Returns the resulting title.
export type ObserveCard = (media: MediaKey, card: Ratings) => Promise<RatedTitle>;

export function createObserveCard(store: TitleStore, epoch: CacheEpoch, clock: Clock, policy: RatingsPolicy): ObserveCard {
  return async (media, card) => {
    const ticket = epoch.ticket();
    const stored = await store.load(media);
    if (!ticket.valid()) return RatedTitle.unseen(media);
    // A newer title in memory wins over the record that was read.
    const known = store.peek(media) ?? stored ?? RatedTitle.unseen(media);
    const observed = known.observeCard(card, clock.now(), policy);
    if (observed !== known) store.save(observed);
    return observed;
  };
}
