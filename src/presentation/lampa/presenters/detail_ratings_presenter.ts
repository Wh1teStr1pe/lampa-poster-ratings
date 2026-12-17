import type { DisplayedRatings } from '../../../application/contracts/poster_ratings';
import { orderedScores, type DisplayedSource } from '../sources/displayed_sources';

export interface DetailScore {
  readonly source: DisplayedSource | 'tmdb';
  readonly name: string;
  readonly value: string;
}

// Lampa places the value before the uppercase source name.
export function presentDetailRatings(ratings: DisplayedRatings, tmdb: string | null = null): readonly DetailScore[] {
  return orderedScores(ratings, tmdb).map(({ source, label, value }) => ({ source, name: label.toUpperCase(), value }));
}
