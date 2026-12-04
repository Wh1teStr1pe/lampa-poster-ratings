import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createClearRatingsCache } from '../../../../application/use_cases/ratings/clear_ratings_cache';

test('a reset starts a new epoch, then drops queued lookups, then clears the titles', async () => {
  const steps: string[] = [];
  const clear = createClearRatingsCache(
    { advance: () => { steps.push('epoch'); } },
    { clear: () => { steps.push('queue'); } },
    { clear: async () => { steps.push('titles'); } },
  );
  await clear();
  assert.deepEqual(steps, ['epoch', 'queue', 'titles']);
});
