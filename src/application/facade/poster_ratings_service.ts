import type { PosterRatingsService } from '../contracts/poster_ratings';
import { toDisplayedRatings } from '../mappers/displayed_ratings_mapper';
import { querySignature, toPosterQuery } from '../mappers/poster_query_mapper';
import type { ClearRatingsCache } from '../use_cases/ratings/clear_ratings_cache';
import type { TrackPosterRatings } from '../use_cases/ratings/track_poster_ratings';

export interface FacadeOptions {
  // Catalogs whose own IDs are TMDB IDs.
  readonly tmdbCatalogs: readonly string[];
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
        start: output => plan.start({
          show: ratings => output.show(toDisplayedRatings(ratings)),
          isCurrent: () => output.isCurrent(),
        }),
      };
    },
    clear,
  };
}
