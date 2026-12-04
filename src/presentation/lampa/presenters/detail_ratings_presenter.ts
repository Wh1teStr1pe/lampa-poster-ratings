import type { DisplayedRatings } from '../../../application/contracts/poster_ratings';
import { displayOrder, displayedSources, type DisplayedSource } from '../sources/displayed_sources';

export interface DetailScoreViewModel {
  readonly source: DisplayedSource;
  // Null removes the score.
  readonly label: string | null;
}

export interface DetailRatingsViewModel {
  // In display order.
  readonly scores: readonly DetailScoreViewModel[];
  // Hides the native scores of the row.
  readonly replacesNative: boolean;
}

export function presentDetailRatings(ratings: DisplayedRatings): DetailRatingsViewModel {
  return {
    scores: displayOrder.map(source => {
      const value = ratings[source];
      return { source, label: value ? displayedSources[source].label + ' ' + value : null };
    }),
    replacesNative: displayOrder.some(source => ratings[source] !== null),
  };
}
