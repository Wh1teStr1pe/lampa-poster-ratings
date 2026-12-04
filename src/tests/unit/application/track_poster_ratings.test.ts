import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { CardRatingsInput, DisplayPreferences, DisplayedRatings, PosterRatingsService } from '../../../application/contracts/poster_ratings';
import { createCore } from '../../support/core';
import { entryRepository, memoryRepository } from '../../support/entry_repository';
import { manualScheduler, settle } from '../../support/manual_scheduler';

const day = 86_400_000;

function card(type: 'movie' | 'tv', id: string | number, imdb: string | number | null, kp: string | number | null): CardRatingsInput {
  return { type, tmdbId: null, catalogId: id, catalog: null, imdb, kp };
}

// Starts a view, lets its stored ratings load, passes the visibility delay and lets any refresh finish.
async function present(service: PosterRatingsService, timers: ReturnType<typeof manualScheduler>, input: CardRatingsInput, preferences: DisplayPreferences) {
  const plan = service.prepare(input, preferences);
  const shown: DisplayedRatings[] = [];
  plan.start({ show: ratings => shown.push(ratings), isCurrent: () => true });
  await settle();
  timers.runDue();
  await settle();
  return { plan, shown, last: shown[shown.length - 1] };
}

test('a view combines normalized card scores with enabled stored scores', async () => {
  const timers = manualScheduler();
  const core = createCore(entryRepository({
    read(key) {
      assert.equal(key, 'movie:42');
      return { imdb: '7.1', kp: '9.0', expires: 5000 };
    },
  }), { async fetch() { throw new Error('Unexpected request'); } }, () => 0, timers.scheduler);
  const input = card('movie', 42, '8,1', null);
  const preferences = { imdb: true, kp: true, enrich: false };
  const first = await present(core.service, timers, input, preferences);
  assert.deepEqual(first.shown, [{ imdb: '8.1', kp: null }, { imdb: '8.1', kp: '9.0' }]);
  assert.equal(first.plan.refreshes, false);
  const imdbOff = await present(core.service, timers, input, { ...preferences, imdb: false });
  assert.deepEqual(imdbOff.shown, [{ imdb: null, kp: '9.0' }]);
});

test('enrichment shows fetched scores and respects a card score during refresh', async () => {
  const timers = manualScheduler();
  let calls = 0;
  const core = createCore(entryRepository(), {
    async fetch() { calls++; return { imdb: '7.0', kp: '9.0' }; },
  }, () => 0, timers.scheduler);
  const input = card('tv', '42', 8.1, null);
  const preferences = { imdb: true, kp: true, enrich: true };
  const enriched = await present(core.service, timers, input, preferences);
  assert.equal(enriched.plan.refreshes, true);
  assert.deepEqual(enriched.last, { imdb: '8.1', kp: '9.0' });
  assert.equal(calls, 1);
  const kpOff = await present(core.service, timers, input, { ...preferences, kp: false });
  assert.deepEqual(kpOff.shown, [{ imdb: '8.1', kp: null }]);
  assert.equal(kpOff.plan.refreshes, false);
});

test('card ratings survive restart, refresh on expiry and do not roll back on redraw', async () => {
  const timers = manualScheduler();
  const storage = memoryRepository();
  let calls = 0;
  let time = 100;
  const start = () => createCore(storage.repository, {
    async fetch() { calls++; return { imdb: '8.4', kp: '7.5' }; },
  }, () => time, timers.scheduler).service;
  const preferences = { imdb: true, kp: true, enrich: true };
  const input = card('movie', 42, '8.1', '7.5');
  let service = start();
  const show = async (value: CardRatingsInput) => (await present(service, timers, value, preferences)).last;
  await show(input);
  service = start();
  time += 6 * day;
  assert.deepEqual(await show({ ...input, imdb: null, kp: null }), { imdb: '8.1', kp: '7.5' });
  await show(input);
  assert.equal(storage.writes(), 1);
  assert.equal(calls, 0);
  time += day;
  assert.deepEqual(await show(input), { imdb: '8.4', kp: '7.5' });
  assert.deepEqual(await show(input), { imdb: '8.4', kp: '7.5' });
  assert.deepEqual(await show({ ...input, kp: '7.6' }), { imdb: '8.4', kp: '7.6' });
  assert.equal(calls, 1);
});

test('a card with the only enabled score checks CUB on expiry or when its missing score is enabled', async () => {
  const timers = manualScheduler();
  let calls = 0;
  let time = 10;
  const core = createCore(entryRepository(), {
    async fetch() { calls++; return { imdb: '8.4', kp: '7.5' }; },
  }, () => time, timers.scheduler);
  const show = async (id: number, kp: boolean) =>
    (await present(core.service, timers, card('tv', id, '8.0', null), { imdb: true, kp, enrich: true })).last;
  assert.deepEqual(await show(12, false), { imdb: '8.0', kp: null });
  assert.equal(calls, 0);
  assert.deepEqual(await show(12, true), { imdb: '8.0', kp: '7.5' });
  await show(13, false);
  time += 7 * day;
  assert.deepEqual(await show(13, false), { imdb: '8.4', kp: null });
  assert.equal(calls, 2);
});

test('refresh reuses a cold disk lookup and prefers any newer in-memory title', async () => {
  const timers = manualScheduler();
  let reads = 0;
  let calls = 0;
  const core = createCore(entryRepository({ read: () => { reads++; return null; } }), {
    async fetch() { calls++; return { imdb: '8.0', kp: '7.2' }; },
  }, () => 100, timers.scheduler);
  const preferences = { imdb: true, kp: true, enrich: true };
  assert.deepEqual((await present(core.service, timers, card('movie', 42, null, null), preferences)).last, { imdb: '8.0', kp: '7.2' });
  assert.equal(reads, 1);
  const blank: DisplayedRatings[] = [];
  core.service.prepare(card('movie', 43, null, null), preferences).start({ show: ratings => blank.push(ratings), isCurrent: () => true });
  await settle();
  core.service.prepare(card('movie', 43, 8.5, 7.9), preferences).start({ show: () => {}, isCurrent: () => true });
  await settle();
  timers.runDue();
  await settle();
  assert.deepEqual(blank[blank.length - 1], { imdb: '8.5', kp: '7.9' });
  assert.equal(calls, 1);
});

test('work prepared before a reset cannot reseed storage after the reset', async () => {
  const timers = manualScheduler();
  const storage = memoryRepository();
  const core = createCore(storage.repository, { async fetch() { throw new Error('Unexpected lookup'); } }, () => 100, timers.scheduler);
  const plan = core.service.prepare(card('movie', 1, 8, 7), { imdb: true, kp: true, enrich: true });
  await core.service.clear();
  plan.start({ show: () => {}, isCurrent: () => true });
  await settle();
  timers.runDue();
  await settle();
  assert.equal(storage.writes(), 0);
});

test('a failing view on a fresh disk hit is isolated like a network subscriber', async () => {
  const timers = manualScheduler();
  const core = createCore(entryRepository({ read: () => ({ imdb: '8.0', kp: '7.0', expires: 1000 }) }),
    { async fetch() { throw new Error('Unexpected network lookup'); } }, () => 100, timers.scheduler);
  const plan = core.service.prepare(card('tv', 12, null, null), { imdb: true, kp: true, enrich: true });
  let drawn = 0;
  plan.start({ show: () => { if (drawn++) throw new Error('Detached view'); }, isCurrent: () => true });
  const received: DisplayedRatings[] = [];
  plan.start({ show: ratings => received.push(ratings), isCurrent: () => true });
  await settle();
  timers.runDue();
  await settle();
  assert.deepEqual(received[received.length - 1], { imdb: '8.0', kp: '7.0' });
});

test('a view that stops being current before the visibility delay does not look the title up', async () => {
  const timers = manualScheduler();
  let calls = 0;
  const core = createCore(entryRepository(), { async fetch() { calls++; return { imdb: '8.0', kp: null }; } }, () => 0, timers.scheduler);
  let current = true;
  const tracking = core.service.prepare(card('movie', 5, null, null), { imdb: true, kp: true, enrich: true })
    .start({ show: () => {}, isCurrent: () => current });
  assert.equal(tracking.pending, true);
  await settle();
  current = false;
  timers.runDue();
  await settle();
  assert.equal(calls, 0);
  const disposed = core.service.prepare(card('movie', 6, null, null), { imdb: true, kp: true, enrich: true })
    .start({ show: () => {}, isCurrent: () => true });
  disposed.dispose();
  timers.runDue();
  await settle();
  assert.equal(calls, 0);
});
