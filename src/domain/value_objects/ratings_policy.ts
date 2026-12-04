import type { Freshness, RetryWindow } from './lifetime';
import { ratingSources, type RatingSource } from './rating_source';
import { hasAllOf, type Ratings } from './ratings';

const day = 86_400_000;

// How long scores stay current and how long a failed lookup waits.
export interface RatingsPolicy {
  // The sources a lookup can supply. Scores for all of them make a result complete.
  readonly completeWith: readonly RatingSource[];
  // A lookup that returned a complete result.
  readonly completeLookupMs: number;
  // A lookup that returned an incomplete result.
  readonly incompleteLookupMs: number;
  // The first scores observed on a card.
  readonly cardSeedMs: number;
  readonly failedLookupBackoffMs: number;
}

export const defaultRatingsPolicy: RatingsPolicy = {
  completeWith: ratingSources,
  completeLookupMs: 7 * day,
  incompleteLookupMs: day,
  cardSeedMs: 7 * day,
  failedLookupBackoffMs: 300_000,
};

// The default policy for a lookup that supplies only some sources.
export function policyFor(completeWith: readonly RatingSource[]): RatingsPolicy {
  return { ...defaultRatingsPolicy, completeWith };
}

// Freshness established for these sources still holds under the policy.
export function covers(policy: RatingsPolicy, sources: readonly RatingSource[]): boolean {
  return policy.completeWith.every(source => sources.includes(source));
}

export function isCompleteFor(policy: RatingsPolicy, ratings: Ratings): boolean {
  return hasAllOf(ratings, policy.completeWith);
}

export function lookupFreshness(policy: RatingsPolicy, lookup: Ratings, now: number): Freshness {
  return { expiresAt: now + (isCompleteFor(policy, lookup) ? policy.completeLookupMs : policy.incompleteLookupMs) };
}

export function cardSeedFreshness(policy: RatingsPolicy, now: number): Freshness {
  return { expiresAt: now + policy.cardSeedMs };
}

export function failedLookupRetry(policy: RatingsPolicy, now: number): RetryWindow {
  return { notBefore: now + policy.failedLookupBackoffMs };
}
