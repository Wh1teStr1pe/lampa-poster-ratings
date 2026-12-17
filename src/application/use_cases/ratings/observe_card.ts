import type { MediaKey } from '../../../domain/value_objects/media_key';
import { noRatings, type Ratings } from '../../../domain/value_objects/ratings';
import type { RatingsPolicy } from '../../../domain/value_objects/ratings_policy';
import { titleRatingsOf, type TitleRatings } from '../../dto/title_ratings';
import type { Clock } from '../../ports/system/clock';
import type { EpochTickets } from '../../session/cache_epoch';
import type { TitleObservations } from '../../session/title_roles';

// Loads a title and records the scores its card shows. Returns the title's ratings.
export type ObserveCard = (media: MediaKey, card: Ratings) => Promise<TitleRatings>;

export function createObserveCard(titles: TitleObservations, epoch: EpochTickets, clock: Clock, policy: RatingsPolicy): ObserveCard {
  return async (media, card) => {
    const ticket = epoch.ticket();
    const stored = await titles.acquire(media);
    if (!ticket.valid()) return titleRatingsOf(noRatings);
    // A newer title in memory wins over the record that was read.
    const title = titles.current(media) ?? stored;
    if (title.observeCard(card, clock.now(), policy)) titles.save(title);
    else titles.finishRecovery(title);
    return titleRatingsOf(title.ratings);
  };
}
