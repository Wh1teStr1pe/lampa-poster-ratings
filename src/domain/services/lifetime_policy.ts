import type { Freshness, RetryWindow } from '../value_objects/lifetime';
import { isComplete, type Ratings } from '../value_objects/ratings';
import type { RatingsPolicy } from '../value_objects/ratings_policy';

export function lookupFreshness(policy: RatingsPolicy, lookup: Ratings, now: number): Freshness {
  return { expiresAt: now + (isComplete(lookup) ? policy.completeLookupMs : policy.incompleteLookupMs) };
}

export function cardSeedFreshness(policy: RatingsPolicy, now: number): Freshness {
  return { expiresAt: now + policy.cardSeedMs };
}

export function failedLookupRetry(policy: RatingsPolicy, now: number): RetryWindow {
  return { notBefore: now + policy.failedLookupBackoffMs };
}
