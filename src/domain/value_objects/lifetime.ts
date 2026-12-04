// The moment until which known scores are current.
export interface Freshness {
  readonly expiresAt: number;
}

// After a failed lookup, the earliest moment for the next one.
export interface RetryWindow {
  readonly notBefore: number;
}

// Scores that were never current, such as those of an unseen title.
export const never: Freshness = Object.freeze({ expiresAt: 0 });

// Null for a moment that is not a finite number.
export function freshUntil(expiresAt: number): Freshness | null {
  return Number.isFinite(expiresAt) ? Object.freeze({ expiresAt }) : null;
}

export function retryNotBefore(notBefore: number): RetryWindow | null {
  return Number.isFinite(notBefore) ? Object.freeze({ notBefore }) : null;
}

export function isNever(freshness: Freshness): boolean {
  return freshness.expiresAt === never.expiresAt;
}

export function isFresh(freshness: Freshness, now: number): boolean {
  return freshness.expiresAt > now;
}

export function blocks(retry: RetryWindow | null, now: number): boolean {
  return retry !== null && retry.notBefore > now;
}
