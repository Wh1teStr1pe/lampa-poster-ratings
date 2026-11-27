import type { Ratings } from '../value_objects/ratings';

export function selectRatings(card: Ratings, cached: Ratings, enabled: Readonly<Record<keyof Ratings, boolean>>): Ratings {
  return {
    imdb: enabled.imdb ? card.imdb ?? cached.imdb : null,
    kp: enabled.kp ? card.kp ?? cached.kp : null,
  };
}
