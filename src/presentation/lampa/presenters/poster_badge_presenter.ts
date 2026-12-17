import type { DisplayedRatings } from '../../../application/contracts/poster_ratings';
import { orderedScores } from '../sources/displayed_sources';

export interface PosterBadgeViewModel {
  // Keep each source and score together when a narrow poster needs a second line.
  readonly labels: readonly string[];
}

export function presentPosterBadge(ratings: DisplayedRatings, tmdb: string | null = null): PosterBadgeViewModel {
  return { labels: orderedScores(ratings, tmdb).map(({ label, value }) => label + ' ' + value) };
}
