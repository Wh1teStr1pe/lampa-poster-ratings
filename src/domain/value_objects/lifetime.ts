// The moment until which known scores are current.
export interface Freshness {
  readonly expiresAt: number;
}

// Scores that were never current, such as those of an unseen title.
export const never: Freshness = { expiresAt: 0 };

export function isNever(freshness: Freshness): boolean {
  return freshness.expiresAt === never.expiresAt;
}

export function isFresh(freshness: Freshness, now: number): boolean {
  return freshness.expiresAt > now;
}

// After a failed lookup, the earliest moment for the next one.
export interface RetryWindow {
  readonly notBefore: number;
}

export function blocks(window: RetryWindow | null, now: number): boolean {
  return window !== null && window.notBefore > now;
}
