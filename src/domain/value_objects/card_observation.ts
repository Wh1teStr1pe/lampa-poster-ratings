import { ratingSources } from './rating_source';
import { ratingsFrom, type Ratings } from './ratings';

// The last score a Lampa card showed for each source.
export type CardObservation = Ratings;

// A card score is new when it differs from the last one a card showed.
export function hasNewScore(last: CardObservation | null, card: Ratings): boolean {
  return ratingSources.some(source => card[source] !== null && card[source] !== last?.[source]);
}

// A new card score replaces the known score; a repeated card score keeps it.
export function overlay(known: Ratings, last: CardObservation | null, card: Ratings): Ratings {
  return ratingsFrom(source => {
    const value = card[source];
    return value !== null && value !== last?.[source] ? value : known[source];
  });
}

export function remember(last: CardObservation | null, card: Ratings): CardObservation {
  return ratingsFrom(source => card[source] ?? last?.[source] ?? null);
}
