import { RatedTitle } from '../../../domain/entities/rated_title';
import type { MediaKey } from '../../../domain/value_objects/media_key';
import type { Ratings } from '../../../domain/value_objects/ratings';
import type { RatingsPolicy } from '../../../domain/value_objects/ratings_policy';
import { titleRatingsOf, type TitleRatings } from '../../dto/title_ratings';
import type { Cancel } from '../../ports/system/cancel';
import type { Clock } from '../../ports/system/clock';
import type { Diagnostics } from '../../ports/system/diagnostics';
import { diagnosticFor } from '../../session/diagnostic_events';
import type { RatingsSource } from '../../ports/external/ratings_source';
import type { EpochTickets } from '../../session/cache_epoch';
import type { RefreshSubscriptions } from '../../session/refresh_queue';
import type { TitleRecords } from '../../session/title_store';

// The output boundary of a refresh: receives the title's ratings once the lookup settles.
export type RefreshOutput = (ratings: TitleRatings) => unknown;

// Looks a title up when its ratings are due, and delivers the resulting ratings.
export type RefreshTitleRatings = (media: MediaKey, output: RefreshOutput) => Cancel;

export interface RefreshDependencies {
  readonly titles: TitleRecords;
  readonly queue: RefreshSubscriptions<TitleRatings>;
  readonly source: RatingsSource;
  readonly epoch: EpochTickets;
  readonly clock: Clock;
  readonly policy: RatingsPolicy;
  readonly diagnostics: Diagnostics;
}

export function createRefreshTitleRatings(deps: RefreshDependencies): RefreshTitleRatings {
  const { titles, source, epoch, clock, policy, diagnostics } = deps;

  // Records a failure: the title keeps its scores and waits before the next lookup.
  function fail(title: RatedTitle, code: string, error: unknown): TitleRatings {
    diagnostics.report(diagnosticFor(error, code));
    title.failLookup(clock.now(), policy);
    titles.save(title);
    return titleRatingsOf(title.ratings);
  }

  async function lookup(media: MediaKey, interested: () => boolean): Promise<TitleRatings> {
    const ticket = epoch.ticket();
    const known = titles.current(media) ?? await titles.load(media) ?? RatedTitle.unseen(media);
    if (known.lookupVerdict(clock.now(), policy) !== 'due' || !interested()) return titleRatingsOf(known.ratings);
    const baseline = known.beginLookup();
    let fetched: { readonly scores: Ratings } | { readonly error: unknown };
    try { fetched = { scores: await source.fetch(media) }; }
    catch (error) { fetched = { error }; }
    // A lookup from before a cache reset changes nothing.
    if (!ticket.valid()) return titleRatingsOf(known.ratings);
    // A card observed while the lookup was in flight is part of the latest title.
    const title = titles.current(media) ?? known;
    if ('error' in fetched) return fail(title, 'ratings_source.failed', fetched.error);
    try {
      title.completeLookup(fetched.scores, baseline, clock.now(), policy);
    } catch (error) {
      // A defect rather than a source failure; it still backs off so it cannot repeat on every view.
      return fail(title, 'ratings_lookup.failed', error);
    }
    titles.save(title);
    return titleRatingsOf(title.ratings);
  }

  return (media, output) => deps.queue.subscribe(media, output, interested => lookup(media, interested));
}
