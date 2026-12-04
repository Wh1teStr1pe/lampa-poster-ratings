import type { PosterRatingsService } from '../contracts/poster_ratings';
import { toDisplayedRatings } from '../mappers/displayed_ratings_mapper';
import { querySignature, toPosterQuery } from '../mappers/poster_query_mapper';
import type { ClearRatingsCache } from '../use_cases/clear_ratings_cache';
import type { TrackPosterRatings } from '../use_cases/track_poster_ratings';

// Implements the public contract by mapping it onto the use cases.
export function createPosterRatingsService(track: TrackPosterRatings, clear: ClearRatingsCache): PosterRatingsService {
  return {
    prepare(input, preferences) {
      const query = toPosterQuery(input, preferences);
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
