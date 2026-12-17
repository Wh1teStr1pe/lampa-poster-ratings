import { test } from 'node:test';
import assert from 'node:assert/strict';
import { httpFailure, retryAfter } from '../../infrastructure/external/cub/retry_after';

test('Retry-After accepts seconds and HTTP dates, never numeric junk or relative dates', () => {
  const now = Date.UTC(2026, 11, 17, 0, 0, 0);
  assert.equal(retryAfter(' 12 ', now), 12000);
  assert.equal(retryAfter('Thu, 17 Dec 2026 00:01:00 GMT', now), 60000);
  assert.equal(retryAfter('Wed, 16 Dec 2026 00:00:00 GMT', now), 0);
  for (const invalid of [undefined, null, false, '1.5', 'next 12', 'in 120 seconds', '-2', '99999999999999999999']) {
    assert.equal(retryAfter(invalid, now), undefined);
  }
  assert.equal(httpFailure(429, () => { throw Error('CORS'); }).kind, 'rate_limited');
});
