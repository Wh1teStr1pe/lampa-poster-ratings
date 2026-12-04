import { ratingSources, type RatingSource } from './rating_source';
import type { Score } from './score';
import type { SourceSelection } from './source_selection';

// Independent IMDb and Kinopoisk scores. A null score is unknown.
export type Ratings = { readonly [source in RatingSource]: Score | null };

export const noRatings: Ratings = { imdb: null, kp: null };

export function ratingsFrom(read: (source: RatingSource) => Score | null): Ratings {
  return { imdb: read('imdb'), kp: read('kp') };
}

export function isComplete(ratings: Ratings): boolean {
  return ratingSources.every(source => ratings[source] !== null);
}

export function isEmpty(ratings: Ratings): boolean {
  return ratingSources.every(source => ratings[source] === null);
}

export function hasSelected(ratings: Ratings, selection: SourceSelection): boolean {
  return ratingSources.every(source => !selection[source] || ratings[source] !== null);
}

export function pick(ratings: Ratings, selection: SourceSelection): Ratings {
  return ratingsFrom(source => selection[source] ? ratings[source] : null);
}
