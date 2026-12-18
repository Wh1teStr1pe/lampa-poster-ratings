import type { PosterRatingsService, PosterTracking } from '../contracts/poster_ratings';
import { wantsRatings } from '../dto/poster_query';
import { toDisplayedRatings } from '../mappers/displayed_ratings_mapper';
import { inlineRatings, querySignature, tmdbVote, toPosterQuery } from '../mappers/poster_query_mapper';
import type { PreloadRatings } from '../use_cases/ratings/preload_ratings';
import type { ClearRatingsCache } from '../use_cases/ratings/clear_ratings_cache';
import type { Tracking, TrackPosterRatings } from '../use_cases/ratings/tracking';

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
export function createPosterRatingsService(track: TrackPosterRatings, clear: ClearRatingsCache, preload: PreloadRatings, options: FacadeOptions): PosterRatingsService {
  return {
    prepare(input, preferences, previous) {
      const query = toPosterQuery(input, preferences, options.tmdbCatalogs);
      const tmdb = tmdbVote(input, options.tmdbCatalogs);
      const inline = inlineRatings(input, query, options.tmdbCatalogs);
      const plan = track(query, previous ? toPosterQuery(previous, preferences, options.tmdbCatalogs) : undefined);
      return {
        observation: wantsRatings(query) ? input : previous ?? null,
        tmdb, signature: querySignature(query, tmdb, inline),
        preview: () => toDisplayedRatings(plan.preview(), inline),
        refreshes: plan.refreshes,
        keeps: tracking => plan.keeps(tracking),
        start: output => toPosterTracking(plan.start({
          show: ratings => output.show(toDisplayedRatings(ratings, inline)),
          isCurrent: () => output.isCurrent(),
          priority: () => output.priority?.() ?? 'visible',
        })),
      };
    },
    preload(inputs, preferences, previous) {
      const map = (input: typeof inputs[number]) => toPosterQuery(input, preferences, options.tmdbCatalogs);
      return preload(inputs.map(map), previous?.map(map));
    },
    clear,
  };
}
