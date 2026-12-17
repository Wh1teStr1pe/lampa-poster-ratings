import { mediaKeyId, type MediaKeyId } from '../../../domain/value_objects/media_key';
import { isEmpty, ratingsFrom, type Ratings } from '../../../domain/value_objects/ratings';
import type { RatingsPolicy } from '../../../domain/value_objects/ratings_policy';
import { changedObservation, wantsRatings, type PosterQuery } from '../../dto/poster_query';
import type { Cancel } from '../../ports/system/cancel';
import type { Clock } from '../../ports/system/clock';
import type { Diagnostics } from '../../ports/system/diagnostics';
import type { PreloadScope } from '../../session/preload_scope';
import { prefetchWindow } from './prefetch_window';
import { selectSources, sameRatings } from '../../dto/title_ratings';
import type { TitleReadiness } from '../../session/title_roles';
import type { ObserveCard } from './observe_card';
import type { ListRefresh } from './refresh_title_ratings';

export type PreloadRatings = (queries: readonly PosterQuery[], previous?: readonly PosterQuery[]) => Cancel;
type IdentifiedQuery = PosterQuery & { readonly media: NonNullable<PosterQuery['media']> };

// A batch has one selection. Merge complementary card data in first-appearance order.
function distinctTitles(queries: readonly PosterQuery[]) {
  const titles = new Map<MediaKeyId, IdentifiedQuery>();
  for (const query of queries) {
    if (!wantsRatings(query)) continue;
    const id = mediaKeyId(query.media);
    const previous = titles.get(id);
    titles.set(id, previous ? {
      ...previous, card: ratingsFrom(source => previous.card[source] ?? query.card[source]),
    } : query);
  }
  return titles;
}

// Preserve a running operation across synchronous list replacement. The
// window bounds both storage reads and the follow-up network subscriptions.
export function createPreloadRatings(titles: TitleReadiness, observe: ObserveCard, refresh: ListRefresh,
  scope: PreloadScope, clock: Clock, policy: RatingsPolicy, diagnostics: Diagnostics): PreloadRatings {
  return (queries, previous) => {
    const prior = previous && distinctTitles(previous);
    const items = distinctTitles(queries);
    const outstanding = new Set<MediaKeyId>();
    const batch = scope.open(outstanding);
    const work: (IdentifiedQuery & { initial: Ratings | undefined })[] = [];
    for (const [id, query] of items) {
      const { media, enrich, selection } = query;
      const title = titles.peek(media);
      const card = changedObservation(query, prior?.get(id), title?.ratings).card;
      if (title?.satisfies(card, selection, clock.now(), policy) && !titles.needsRecovery(media)) continue;
      const shared = enrich && refresh.joinRunning?.(media, () => {}, () => 'background');
      if (shared) batch.add(shared);
      outstanding.add(id);
      work.push({ ...query, card, enrich: enrich && !shared, initial: title?.ratings });
    }

    const warming = prefetchWindow(work, diagnostics, item => !item.enrich || !isEmpty(item.card));
    warming.start(async ({ media, card: snapshot, enrich, selection, initial }) => {
      // Once admitted, mounted entries join with their live display priority.
      outstanding.delete(mediaKeyId(media));
      // Only replay observations whose source has not changed since the list arrived.
      const current = titles.peek(media)?.ratings;
      const card = current === initial ? snapshot : ratingsFrom(source =>
        current?.[source] && current[source] !== initial?.[source] ? null : snapshot[source]);
      const before = await observe(media, card);
      if (!batch.active() || !enrich || titles.peek(media)?.satisfies(card, selection, clock.now(), policy)) return;

      await new Promise<void>(resolve => {
        // A provider can settle before it returns the cancellation handle.
        let finished = false;
        let forget: Cancel | undefined;
        const completed = () => {
          if (finished) return false;
          finished = true;
          forget?.();
          resolve();
          return true;
        };
        const stop = refresh(media, after => {
          if (!completed()) return;
          if (batch.active() && titles.peek(media)?.lookupVerdict(clock.now(), policy) === 'fresh') {
            const useful = !sameRatings(selectSources(before, selection), selectSources(after, selection));
            warming.feedback(useful);
            if (useful) batch.warmed(media);
          }
        }, () => 'background', completed);
        if (!finished) forget = batch.add(() => { completed(); stop(); });
      });
    }, batch.active, batch.fastNavigation);
    return batch.close;
  };
}
