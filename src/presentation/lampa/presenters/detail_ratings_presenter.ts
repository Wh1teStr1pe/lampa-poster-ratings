import type { DisplayedRatings } from '../../../application/contracts/poster_ratings';
import { displayOrder, displayedSources, type DisplayedSource } from '../sources/displayed_sources';

export interface DetailScore {
  readonly source: DisplayedSource | 'tmdb';
  readonly name: string;
  readonly value: string;
}

// Lampa's detail row puts TMDB first, with each value before its source name.
export function presentDetailRatings(ratings: DisplayedRatings, tmdb: string | null = null): readonly DetailScore[] {
  const scores: DetailScore[] = [];
  if (tmdb) scores.push({ source: 'tmdb', name: 'TMDB', value: tmdb });
  for (const source of displayOrder) {
    const value = ratings[source];
    if (value) scores.push({ source, name: displayedSources[source].label.toUpperCase(), value });
  }
  return scores;
}
