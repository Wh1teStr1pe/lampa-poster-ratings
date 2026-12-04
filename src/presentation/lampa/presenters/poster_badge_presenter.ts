import type { DisplayedRatings } from '../../../application/contracts/poster_ratings';
import { scoreLabel } from './rating_labels';

export interface PosterBadgeViewModel {
  // Null restores the native poster score.
  readonly label: string | null;
}

export function presentPosterBadge(ratings: DisplayedRatings): PosterBadgeViewModel {
  const parts = [ratings.imdb && scoreLabel('imdb', ratings.imdb), ratings.kp && scoreLabel('kp', ratings.kp)].filter(Boolean);
  return { label: parts.length ? parts.join(' · ') : null };
}
