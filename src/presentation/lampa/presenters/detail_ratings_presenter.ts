import type { DisplayedRatings } from '../../../application/contracts/poster_ratings';
import { scoreLabel, type LabelledSource } from './rating_labels';

export interface DetailScoreViewModel {
  readonly source: LabelledSource;
  // Null removes the score.
  readonly label: string | null;
}

export interface DetailRatingsViewModel {
  // In insertion order: each score is placed before the previous one, ahead of the age label.
  readonly scores: readonly DetailScoreViewModel[];
  // Hides the native scores of the row.
  readonly replacesNative: boolean;
}

export function presentDetailRatings(ratings: DisplayedRatings): DetailRatingsViewModel {
  const order: readonly LabelledSource[] = ['kp', 'imdb'];
  return {
    scores: order.map(source => {
      const value = ratings[source];
      return { source, label: value ? scoreLabel(source, value) : null };
    }),
    replacesNative: Boolean(ratings.imdb || ratings.kp),
  };
}
