import { ratingSources, type RatingSource } from './rating_source';
import type { Score } from './score';
import type { SourceSelection } from './source_selection';

// Independent scores per source. A null score is unknown.
export type Ratings = { readonly [source in RatingSource]: Score | null };

export const noRatings: Ratings = ratingsFrom(() => null);

export function ratingsFrom(read: (source: RatingSource) => Score | null): Ratings {
  return Object.fromEntries(ratingSources.map(source => [source, read(source)])) as Ratings;
}

// Every listed source has a score.
export function hasAllOf(ratings: Ratings, sources: readonly RatingSource[]): boolean {
  return sources.every(source => ratings[source] !== null);
}

export function isEmpty(ratings: Ratings): boolean {
  return ratingSources.every(source => ratings[source] === null);
}

export function hasSelected(ratings: Ratings, selection: SourceSelection): boolean {
  return hasAllOf(ratings, ratingSources.filter(source => selection[source]));
}

export function pick(ratings: Ratings, selection: SourceSelection): Ratings {
  return ratingsFrom(source => selection[source] ? ratings[source] : null);
}
