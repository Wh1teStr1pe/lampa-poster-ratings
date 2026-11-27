import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createDisplayPosterRatings } from '../../application/use_cases/create_display_poster_ratings';
import type { CacheEntry } from '../../application/ports/ratings_repository';
import type { CardRatingsInput } from '../../application/use_cases/display_poster_ratings';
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

test('card ratings survive restart, refresh on expiry and do not roll back on redraw', async () => {
  const entries = new Map<string, CacheEntry>();
  let writes = 0;
  let calls = 0;
  let time = 100;
  const repository = {
    async read(key: string) { return entries.get(key) ?? null; },
    async write(key: string, entry: CacheEntry) {
      writes++;
      entries.set(key, entry);
    },
    async clear() { entries.clear(); },
  };
  const start = () => createDisplayPosterRatings(createPosterRatings(repository, {
    async fetch() { calls++; return { imdb: '8.4', kp: '7.5' }; },
  }, () => time));
  const options = { imdb: true, kp: true, enrich: true };
  const card = { type: 'movie', id: 42, imdb: '8.1', kp: '7.5' } as const;
  let display = start();
  async function show(input: CardRatingsInput) {
    const view = display.prepare(input, options);
    await view.cached?.();
    return view.refresh ? await new Promise(resolve => view.refresh!(resolve)) : view.current();
  }
  await show(card);
  display = start();
  time += 6 * 86400000;
  assert.deepEqual(await show({ ...card, imdb: null, kp: null }), { imdb: '8.1', kp: '7.5' });
  await show(card);
  assert.equal(writes, 1);
  assert.equal(calls, 0);
  time += 86400000;
  assert.deepEqual(await show(card), { imdb: '8.4', kp: '7.5' });
  assert.deepEqual(await show(card), { imdb: '8.4', kp: '7.5' });
  assert.deepEqual(await show({ ...card, kp: '7.6' }), { imdb: '8.4', kp: '7.6' });
  assert.equal(calls, 1);
});

test('a card with the only enabled score checks CUB on expiry or when its missing score is enabled', async () => {
  let calls = 0;
  let time = 10;
  const lookup = createPosterRatings({
    async read() { return null; }, async write() {}, async clear() {},
  }, { async fetch() { calls++; return { imdb: '8.4', kp: '7.5' }; } }, () => time);
  const display = createDisplayPosterRatings(lookup);
  const card = { type: 'tv', id: 12, imdb: '8.0', kp: null } as const;
  async function show(id: number, kp: boolean) {
    const request = display.prepare({ ...card, id }, { imdb: true, kp, enrich: true });
    await request.cached?.();
    return request.refresh ? await new Promise(resolve => request.refresh!(resolve)) : request.current();
  }
  assert.deepEqual(await show(12, false), { imdb: '8.0', kp: null });
  assert.equal(calls, 0);
  assert.deepEqual(await show(12, true), { imdb: '8.0', kp: '7.5' });
  await show(13, false);
  time += 7 * 86400000;
  assert.deepEqual(await show(13, false), { imdb: '8.4', kp: null });
  assert.equal(calls, 2);
});

test('refresh reuses a cold disk lookup and prefers any newer in-memory entry', async () => {
  let reads = 0;
  let calls = 0;
  const lookup = createPosterRatings({
    async read() { reads++; return null; }, async write() {}, async clear() {},
  }, { async fetch() { calls++; return { imdb: '8.0', kp: '7.2' }; } }, () => 100);
  const display = createDisplayPosterRatings(lookup);
  const options = { imdb: true, kp: true, enrich: true };
  const card = { type: 'movie', id: 42, imdb: null, kp: null } as const;
  const request = display.prepare(card, options);
  await request.cached!();
  assert.deepEqual(await new Promise(resolve => request.refresh!(resolve)), { imdb: '8.0', kp: '7.2' });
  assert.equal(reads, 1);
  const other = { ...card, id: 43 };
  const blank = display.prepare(other, options);
  await blank.cached!();
  await display.prepare({ ...other, imdb: 8.5, kp: 7.9 }, options).cached!();
  assert.deepEqual(await new Promise(resolve => blank.refresh!(resolve)), { imdb: '8.5', kp: '7.9' });
  assert.equal(calls, 1);
});

test('delayed work prepared before reset cannot reseed storage after reset', async () => {
  let writes = 0;
  const display = createDisplayPosterRatings(createPosterRatings({
    async read() { return null; }, async write() { writes++; }, async clear() {},
  }, { async fetch() { throw new Error('Unexpected lookup'); } }, () => 100));
  const request = display.prepare({ type: 'movie', id: 1, imdb: 8, kp: 7 },
    { imdb: true, kp: true, enrich: true });
  await display.clear();
  await request.cached!();
  assert.equal(writes, 0);
});

test('a rejected renderer on a fresh disk hit is isolated like a network subscriber', async () => {
  const display = createDisplayPosterRatings(createPosterRatings({
    async read() { return { imdb: '8.0', kp: '7.0', expires: 1000 }; },
    async write() {}, async clear() {},
  }, { async fetch() { throw new Error('Unexpected network lookup'); } }, () => 100));
  const request = display.prepare({ type: 'tv', id: 12, imdb: null, kp: null },
    { imdb: true, kp: true, enrich: true });
  request.refresh!(async () => { throw new Error('Detached disk renderer'); });
  const received = await new Promise(resolve => request.refresh!(resolve));
  assert.deepEqual(received, { imdb: '8.0', kp: '7.0' });
  await new Promise(resolve => setImmediate(resolve));
});
