const day = 86_400_000;

// How long ratings stay current and how long a failed lookup waits.
export interface RatingsPolicy {
  // A lookup that returned both scores.
  readonly completeLookupMs: number;
  // A lookup that returned one or no score.
  readonly incompleteLookupMs: number;
  // The first scores observed on a card.
  readonly cardSeedMs: number;
  readonly failedLookupBackoffMs: number;
}

export const defaultRatingsPolicy: RatingsPolicy = {
  completeLookupMs: 7 * day,
  incompleteLookupMs: day,
  cardSeedMs: 7 * day,
  failedLookupBackoffMs: 300_000,
};
