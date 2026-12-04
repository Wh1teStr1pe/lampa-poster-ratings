import type { DisplayedRatings } from '../../../application/contracts/poster_ratings';
import { displayOrder, displayedSources } from '../sources/displayed_sources';

export interface PosterBadgeViewModel {
  // Null restores the native poster score.
  readonly label: string | null;
}

export function presentPosterBadge(ratings: DisplayedRatings): PosterBadgeViewModel {
  const parts = displayOrder.flatMap(source => {
    const value = ratings[source];
    return value ? [displayedSources[source].label + ' ' + value] : [];
  });
  return { label: parts.length ? parts.join(' · ') : null };
}
