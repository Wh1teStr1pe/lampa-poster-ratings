import { ratingSources } from '../value_objects/rating_source';
import { ratingsFrom, type Ratings } from '../value_objects/ratings';

// A card score is new when it differs from the last score observed on a card.
export function hasNewCardScore(lastCard: Ratings | null, card: Ratings): boolean {
  return ratingSources.some(source => card[source] !== null && card[source] !== lastCard?.[source]);
}

// A new card score replaces the known score; a repeated card score keeps it.
export function overlayCard(known: Ratings, lastCard: Ratings | null, card: Ratings): Ratings {
  return ratingsFrom(source => {
    const value = card[source];
    return value !== null && value !== lastCard?.[source] ? value : known[source];
  });
}

// The last value a card showed for each source.
export function rememberCard(lastCard: Ratings | null, card: Ratings): Ratings {
  return ratingsFrom(source => card[source] ?? lastCard?.[source] ?? null);
}

export interface LookupMerge {
  // The title when the lookup completed.
  readonly latest: Ratings;
  readonly latestCard: Ratings | null;
  // The card observation when the lookup started.
  readonly baselineCard: Ratings | null;
  // The lookup only fills the missing scores of a current partial card.
  readonly fillingMissing: boolean;
  readonly lookup: Ratings;
}

// A card score observed while the lookup was in flight takes precedence. An omitted
// lookup score is unknown, so it never erases a known score.
export function mergeLookup(merge: LookupMerge): Ratings {
  return ratingsFrom(source => {
    const hostValue = merge.latestCard?.[source] ?? null;
    if (hostValue !== null && (merge.fillingMissing || hostValue !== merge.baselineCard?.[source])) return merge.latest[source];
    return merge.lookup[source] ?? merge.latest[source] ?? hostValue;
  });
}
