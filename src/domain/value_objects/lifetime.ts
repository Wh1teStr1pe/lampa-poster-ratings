// The moment until which known ratings are current. Zero means never current.
export interface Freshness {
  readonly expiresAt: number;
}

export const never: Freshness = { expiresAt: 0 };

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
