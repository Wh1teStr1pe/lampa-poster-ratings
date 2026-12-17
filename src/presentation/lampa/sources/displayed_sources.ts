import type { DisplayedRatings } from '../../../application/contracts/poster_ratings';

export type DisplayedSource = keyof DisplayedRatings;

interface SourcePresentation {
  // The badge label before the score.
  readonly label: string;
  // The name of the setting that shows or hides the source.
  readonly setting: string;
  // The field of a Lampa card that carries the score.
  readonly cardField: string;
  // The class of Lampa's native score for the source on a detail page.
  readonly nativeScore: string;
}

// Everything presentation knows about each source. A source added to the contract
// fails to compile here until it is described.
export const displayedSources = Object.freeze({
  imdb: Object.freeze({ label: 'IMDb', setting: 'Show IMDb', cardField: 'imdb_rating', nativeScore: 'rate--imdb' } as const),
  kp: Object.freeze({ label: 'KP', setting: 'Show Kinopoisk', cardField: 'kp_rating', nativeScore: 'rate--kp' } as const),
}) satisfies Record<DisplayedSource, SourcePresentation>;

// Display order, derived from the registry so it lists every source.
export const displayOrder = Object.freeze(Object.keys(displayedSources) as DisplayedSource[]);

export function perDisplayedSource<T>(read: (source: DisplayedSource) => T): Record<DisplayedSource, T> {
  return Object.fromEntries(displayOrder.map(source => [source, read(source)])) as Record<DisplayedSource, T>;
}

// TMDB belongs to the current card and always follows the shared sources.
export function orderedScores(ratings: DisplayedRatings, tmdb: string | null) {
  const scores: { source: DisplayedSource | 'tmdb'; label: string; value: string }[] = [];
  for (const source of displayOrder) {
    const value = ratings[source];
    if (value) scores.push({ source, label: displayedSources[source].label, value });
  }
  if (tmdb) scores.push({ source: 'tmdb', label: 'TMDB', value: tmdb });
  return scores;
}
