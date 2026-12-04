import type { Ratings } from '../../domain/value_objects/ratings';
import type { DisplayedRatings } from '../contracts/poster_ratings';

export function toDisplayedRatings(ratings: Ratings): DisplayedRatings {
  return { imdb: ratings.imdb, kp: ratings.kp };
}
