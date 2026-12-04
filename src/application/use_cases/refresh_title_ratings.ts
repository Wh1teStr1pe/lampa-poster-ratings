import { RatedTitle } from '../../domain/entities/rated_title';
import { mediaKeyId, type MediaKey } from '../../domain/value_objects/media_key';
import type { Ratings } from '../../domain/value_objects/ratings';
import type { RatingsPolicy } from '../../domain/value_objects/ratings_policy';
import type { Clock } from '../ports/clock';
import type { Diagnostics } from '../ports/diagnostics';
import { RatingsSourceError, type RatingsSource } from '../ports/ratings_source';
import type { Cancel } from '../ports/scheduler';
import type { CacheEpoch } from '../session/cache_epoch';
import type { RatingsListener, RefreshQueue } from '../session/refresh_queue';
import type { TitleStore } from '../session/title_store';

// Looks a title up when its ratings are due, and delivers the resulting ratings.
// `observed` is a title the caller already loaded, which memory may have evicted since.
export type RefreshTitleRatings = (media: MediaKey, listener: RatingsListener, observed?: RatedTitle) => Cancel;

export interface RefreshDependencies {
  readonly store: TitleStore;
  readonly queue: RefreshQueue;
  readonly source: RatingsSource;
  readonly epoch: CacheEpoch;
  readonly clock: Clock;
  readonly policy: RatingsPolicy;
  readonly diagnostics: Diagnostics;
}

export function createRefreshTitleRatings(deps: RefreshDependencies): RefreshTitleRatings {
  const { store, source, epoch, clock, policy, diagnostics } = deps;

  async function lookup(media: MediaKey, interested: () => boolean, observed?: RatedTitle) {
    const ticket = epoch.ticket();
    // A title observed for another media key is not this title.
    const sameTitle = observed && mediaKeyId(observed.key) === mediaKeyId(media) ? observed : undefined;
    const known = store.peek(media) ?? sameTitle ?? await store.load(media) ?? RatedTitle.unseen(media);
    const verdict = known.lookupVerdict(clock.now());
    if (verdict !== 'due' || !interested()) return known.ratings;
    const baseline = known.beginLookup();
    let scores: Ratings;
    try {
      scores = await source.fetch(media);
    } catch (error) {
      diagnostics.report({ code: error instanceof RatingsSourceError ? error.code() : 'ratings_source.failed' });
      const failed = (store.peek(media) ?? known).failLookup(clock.now(), policy);
      if (ticket.valid()) store.save(failed);
      return failed.ratings;
    }
    let next: RatedTitle;
    try {
      // A card observed while the lookup was in flight is part of the latest title.
      next = (store.peek(media) ?? known).completeLookup(scores, baseline, clock.now(), policy);
    } catch (error) {
      // A defect, not a source failure: no retry window, and the views keep what they show.
      diagnostics.report({ code: 'ratings_lookup.failed' });
      throw error;
    }
    if (ticket.valid()) store.save(next);
    return next.ratings;
  }

  return (media, listener, observed) =>
    deps.queue.subscribe(media, listener, interested => lookup(media, interested, observed));
}
