import type { DisplayedRatings } from '../../../application/contracts/poster_ratings';
import { displayOrder, displayedSources } from '../sources/displayed_sources';

export interface PosterBadgeViewModel {
  // Keep each source and score together when a narrow poster needs a second line.
  readonly labels: readonly string[];
}

export function presentPosterBadge(ratings: DisplayedRatings, tmdb: string | null = null): PosterBadgeViewModel {
  const parts = displayOrder.flatMap(source => {
    const value = ratings[source];
    return value ? [displayedSources[source].label + ' ' + value] : [];
  });
  if (tmdb) parts.push('TMDB ' + tmdb);
  return { labels: parts };
}
