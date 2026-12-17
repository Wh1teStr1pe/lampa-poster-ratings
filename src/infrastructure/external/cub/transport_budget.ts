import { TokenBucket } from 'limiter';

// A local smoothing budget, independent of server quotas. One credit per
// monotonic millisecond avoids accumulating fractional costs at integer boundaries.
// Allow the first two six-column rows immediately, then refill one attempt
// every 20 ms. This smooths fast responses without delaying the next viewport.
const burst = 12;
const cost = 20;

export function transportBudget() {
  const bucket = new TokenBucket({ bucketSize: burst * cost, interval: 1000, tokensPerInterval: 1000 });
  bucket.content = bucket.bucketSize;
  // Never reserve a future token. Cancelled waiters must not be charged.
  return () => bucket.tryRemoveTokens(cost) ? 0 : Math.max(1, bucket.getWaitTime(cost));
}
