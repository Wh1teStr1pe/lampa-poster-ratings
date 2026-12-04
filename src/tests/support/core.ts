import type { DiagnosticEvent } from '../../application/ports/diagnostics';
import type { RatingsSource } from '../../application/ports/ratings_source';
import type { Scheduler } from '../../application/ports/scheduler';
import type { RatedTitleRepository } from '../../application/ports/title_repository';
import { createPosterRatingsService } from '../../application/facade/poster_ratings_service';
import { createCacheEpoch } from '../../application/session/cache_epoch';
import { createRefreshQueue, type RatingsListener } from '../../application/session/refresh_queue';
import { createTitleStore } from '../../application/session/title_store';
import { createClearRatingsCache } from '../../application/use_cases/clear_ratings_cache';
import { createObserveCard } from '../../application/use_cases/observe_card';
import { createRefreshTitleRatings } from '../../application/use_cases/refresh_title_ratings';
import { createShowPosterRatings } from '../../application/use_cases/show_poster_ratings';
import { createTrackPosterRatings } from '../../application/use_cases/track_poster_ratings';
import type { MediaKey } from '../../domain/value_objects/media_key';
import { noRatings, type Ratings } from '../../domain/value_objects/ratings';
import { defaultRatingsPolicy } from '../../domain/value_objects/ratings_policy';
import { asRatings, type RawScore } from './builders';
import { manualScheduler } from './manual_scheduler';

export interface ScriptedSource {
  fetch(media: MediaKey): Promise<{ imdb?: RawScore; kp?: RawScore }>;
}

// Wires the application like bootstrap does, with controlled ports.
export function createCore(repository: RatedTitleRepository, source: ScriptedSource | RatingsSource, now: () => number,
  scheduler: Scheduler = manualScheduler().scheduler) {
  const clock = { now };
  const diagnostics: DiagnosticEvent[] = [];
  const report = { report: (event: DiagnosticEvent) => { diagnostics.push(event); } };
  const ratingsSource: RatingsSource = { fetch: async media => asRatings(await source.fetch(media)) };
  const epoch = createCacheEpoch();
  const store = createTitleStore(repository, epoch, report);
  const queue = createRefreshQueue(epoch);
  const observe = createObserveCard(store, epoch, clock, defaultRatingsPolicy);
  const refresh = createRefreshTitleRatings({
    store, queue, source: ratingsSource, epoch, clock, policy: defaultRatingsPolicy, diagnostics: report,
  });
  const show = createShowPosterRatings(store);
  const track = createTrackPosterRatings({ store, epoch, clock, scheduler, show, observe, refresh });
  const clear = createClearRatingsCache(epoch, queue, store);
  return {
    store, epoch, observe, refresh, show, track, clear, diagnostics,
    service: createPosterRatingsService(track, clear),
    peek: (media: MediaKey): Ratings => store.peek(media)?.ratings ?? noRatings,
    fresh: (media: MediaKey, card: Ratings, selection: { imdb: boolean; kp: boolean }) =>
      store.peek(media)?.satisfies(card, selection, now()) ?? false,
    refreshed: (media: MediaKey) => new Promise<Ratings>(resolve => refresh(media, resolve as RatingsListener)),
  };
}
