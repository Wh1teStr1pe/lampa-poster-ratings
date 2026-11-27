import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createDisplayPosterRatings } from '../../application/use_cases/create_display_poster_ratings';
import { createPosterRatings } from '../../application/use_cases/poster_ratings';

test('the display use case combines normalized card scores with enabled cached scores', async () => {
  const lookup = createPosterRatings({
    async read(key) {
      assert.equal(key, 'movie:42');
      return { imdb: '7.1', kp: '9.0', expires: 5000 };
    },
    async write() {}, async clear() {},
  }, { async fetch() { throw new Error('Unexpected request'); } }, () => 0);
  const display = createDisplayPosterRatings(lookup);
  const card = { type: 'movie', id: 42, imdb: '8,1', kp: null } as const;
  const preferences = { imdb: true, kp: true, enrich: false };
  const first = display.prepare(card, preferences);
  assert.deepEqual(first.current(), { imdb: '8.1', kp: null });
  assert.deepEqual(await first.cached?.(), { imdb: '8.1', kp: '9.0' });
  assert.equal(first.refresh, undefined);
  assert.deepEqual(display.prepare(card, { ...preferences, imdb: false }).current(), { imdb: null, kp: '9.0' });
});

test('enrichment emits display DTOs and respects a direct score during refresh', async () => {
  let calls = 0;
  const lookup = createPosterRatings({
    async read() { return null; }, async write() {}, async clear() {},
  }, {
    async fetch() { calls++; return { imdb: '7.0', kp: '9.0' }; },
  }, () => 0);
  const display = createDisplayPosterRatings(lookup);
  const card = { type: 'tv', id: '42', imdb: 8.1, kp: null } as const;
  const options = { imdb: true, kp: true, enrich: true };
  const request = display.prepare(card, options);
  assert.ok(request.refresh);
  const updated = await new Promise(resolve => request.refresh!(resolve));
  assert.deepEqual(updated, { imdb: '8.1', kp: '9.0' });
  assert.equal(calls, 1);
  const disabled = display.prepare(card, { ...options, kp: false });
  assert.deepEqual(disabled.current(), { imdb: '8.1', kp: null });
  assert.equal(disabled.cached, undefined);
  assert.equal(disabled.refresh, undefined);
});
