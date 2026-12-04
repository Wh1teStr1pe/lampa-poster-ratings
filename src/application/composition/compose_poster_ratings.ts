import { policyFor } from '../../domain/value_objects/ratings_policy';
import type { PosterRatingsService } from '../contracts/poster_ratings';
import type { TitleRatings } from '../dto/title_ratings';
import { createPosterRatingsService } from '../facade/poster_ratings_service';
import type { Clock } from '../ports/system/clock';
import type { Diagnostics } from '../ports/system/diagnostics';
import type { RatingsSource } from '../ports/external/ratings_source';
import type { Scheduler } from '../ports/system/scheduler';
import type { RatedTitleRepository } from '../ports/repositories/title_repository';
import { createCacheEpoch } from '../session/cache_epoch';
import { createPersistenceOrder } from '../session/persistence_order';
import { createRefreshQueue } from '../session/refresh_queue';
import { createTitleMemory } from '../session/title_memory';
import { createTitleStore } from '../session/title_store';
import { createUnreadableTitles } from '../session/unreadable_titles';
import { createClearRatingsCache } from '../use_cases/ratings/clear_ratings_cache';
import { createObserveCard } from '../use_cases/ratings/observe_card';
import { createRefreshTitleRatings } from '../use_cases/ratings/refresh_title_ratings';
import { createShowPosterRatings } from '../use_cases/ratings/show_poster_ratings';
import { createTrackPosterRatings } from '../use_cases/ratings/track_poster_ratings';

// The technologies the application runs on.
export interface PosterRatingsPorts {
  readonly repository: RatedTitleRepository;
  readonly source: RatingsSource;
  readonly clock: Clock;
  readonly scheduler: Scheduler;
  readonly diagnostics: Diagnostics;
  // Catalogs whose own IDs are TMDB IDs.
  readonly tmdbCatalogs: readonly string[];
}

// Builds the application object graph once. Tests use the parts; bootstrap uses only the service.
export function composePosterRatingsParts(ports: PosterRatingsPorts) {
  const { repository, source, clock, scheduler, diagnostics } = ports;
  const policy = policyFor(source.provides);
  const epoch = createCacheEpoch();
  const titles = createTitleStore({
    repository, epoch, diagnostics,
    memory: createTitleMemory(), unreadable: createUnreadableTitles(), order: createPersistenceOrder(),
  });
  const queue = createRefreshQueue<TitleRatings>(epoch, diagnostics);
  const observe = createObserveCard(titles, epoch, clock, policy);
  const refresh = createRefreshTitleRatings({ titles, queue, source, epoch, clock, policy, diagnostics });
  const show = createShowPosterRatings(titles);
  const track = createTrackPosterRatings({ titles, epoch, clock, policy, scheduler, diagnostics, show, observe, refresh });
  const clear = createClearRatingsCache(epoch, queue, titles);
  const service: PosterRatingsService = createPosterRatingsService(track, clear, { tmdbCatalogs: ports.tmdbCatalogs });
  return { service, titles, observe, refresh, show, clear };
}

// The application as presentation sees it.
export function composePosterRatings(ports: PosterRatingsPorts): PosterRatingsService {
  return composePosterRatingsParts(ports).service;
}
