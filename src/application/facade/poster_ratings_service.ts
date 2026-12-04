import type { PosterRatingsService, PosterTracking } from '../contracts/poster_ratings';
import { toDisplayedRatings } from '../mappers/displayed_ratings_mapper';
import { querySignature, toPosterQuery } from '../mappers/poster_query_mapper';
import type { ClearRatingsCache } from '../use_cases/ratings/clear_ratings_cache';
import type { Tracking, TrackPosterRatings } from '../use_cases/ratings/track_poster_ratings';

export interface FacadeOptions {
  // Catalogs whose own IDs are TMDB IDs.
  readonly tmdbCatalogs: readonly string[];
}

// The contract's tracking hides the use case's own object.
function toPosterTracking(tracking: Tracking): PosterTracking {
  return {
    get pending() { return tracking.pending; },
    redraw: () => tracking.redraw(),
    dispose: () => tracking.dispose(),
  };
}

// Implements the public contract by mapping it onto the use cases.
export function createPosterRatingsService(track: TrackPosterRatings, clear: ClearRatingsCache, options: FacadeOptions): PosterRatingsService {
  return {
    prepare(input, preferences) {
      const query = toPosterQuery(input, preferences, options.tmdbCatalogs);
      const plan = track(query);
      return {
        signature: querySignature(query),
        refreshes: plan.refreshes,
        keeps: tracking => plan.keeps({ pending: tracking.pending, redraw: () => tracking.redraw(), dispose: () => tracking.dispose() }),
        start: output => toPosterTracking(plan.start({
          show: ratings => output.show(toDisplayedRatings(ratings)),
          isCurrent: () => output.isCurrent(),
        })),
      };
    },
    clear,
  };
}
