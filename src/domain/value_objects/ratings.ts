import { ratingSources, type RatingSource } from './rating_source';
import type { Score } from './score';
import type { SourceSelection } from './source_selection';

// Independent scores per source. A null score is unknown.
export type Ratings = { readonly [source in RatingSource]: Score | null };

// Any per-source record of optional values, such as ratings or their plain response model.
export type PerSource<T> = { readonly [source in RatingSource]: T | null };

export function ratingsFrom(read: (source: RatingSource) => Score | null): Ratings {
  return perSource(read);
}

export function perSource<T>(read: (source: RatingSource) => T | null): PerSource<T> {
  return Object.freeze(Object.fromEntries(ratingSources.map(source => [source, read(source)]))) as PerSource<T>;
}

export const noRatings: Ratings = ratingsFrom(() => null);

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

// The values of the enabled sources; the others become unknown.
export function pick<T>(values: PerSource<T>, selection: SourceSelection): PerSource<T> {
  return perSource(source => selection[source] ? values[source] : null);
}
