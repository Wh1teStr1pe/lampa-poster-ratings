declare const finiteMoment: unique symbol;

// The moment until which known scores are current. Only freshUntil and never create one,
// so the moment is always finite.
export interface Freshness {
  readonly expiresAt: number;
  readonly [finiteMoment]: true;
}

// After a failed lookup, the earliest moment for the next one. Only retryNotBefore creates one.
export interface RetryWindow {
  readonly notBefore: number;
  readonly [finiteMoment]: true;
}

// Null for a moment that is not a finite number.
export function freshUntil(expiresAt: number): Freshness | null {
  return Number.isFinite(expiresAt) ? Object.freeze({ expiresAt }) as Freshness : null;
}

// Scores that were never current, such as those of an unseen title.
export const never: Freshness = Object.freeze({ expiresAt: 0 }) as Freshness;

export function retryNotBefore(notBefore: number): RetryWindow | null {
  return Number.isFinite(notBefore) ? Object.freeze({ notBefore }) as RetryWindow : null;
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
