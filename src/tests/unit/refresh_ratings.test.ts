import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createPosterRatings, type PosterRatings } from '../../application/use_cases/poster_ratings';
import type { CacheEntry } from '../../application/ports/ratings_repository';
import type { Ratings } from '../../domain/value_objects/ratings';

const media = { type: 'movie', id: '1' } as const;
const oneDay = 86_400_000;
function refresh(service: PosterRatings) {
  return new Promise<Ratings>(resolve => service.refresh(media, resolve));
}

test('partial scores retry after a day; a failed refresh preserves the score and backs off', async () => {
  let time = 0;
  let calls = 0;
  let stored: CacheEntry | null = null;
  const service = createPosterRatings({
    async read() { return stored; },
    async write(_key, entry) { stored = entry; },
    async clear() { stored = null; },
  }, {
    async fetch() {
      if (++calls === 1) return { imdb: '8.0', kp: null };
      throw new Error('offline');
    },
  }, () => time);
  await refresh(service);
  time = oneDay - 1;
  await refresh(service);
  assert.equal(calls, 1);
  time = oneDay;
  assert.equal((await refresh(service)).imdb, '8.0');
  assert.equal(calls, 2);
  time += 299_999;
  await refresh(service);
  assert.equal(calls, 2);
  time++;
  await refresh(service);
  assert.equal(calls, 3);
});

test('a response arriving after cache reset cannot restore old scores', async () => {
  let complete!: (ratings: Ratings) => void;
  let started!: () => void;
  const sending = new Promise<void>(resolve => { started = resolve; });
  let writes = 0;
  let updates = 0;
  const service = createPosterRatings({
    async read() { return null; },
    async write() { writes++; },
    async clear() {},
  }, {
    fetch() { return new Promise(resolve => { complete = resolve; started(); }); },
  }, () => 0);
  service.refresh(media, () => updates++);
  await sending;
  await service.clear();
  complete({ imdb: '8.0', kp: null });
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(service.peek(media).imdb, null);
  assert.equal(updates, 0);
  assert.equal(writes, 0);
});

test('a failed persistent reset is reported and a later reset can succeed', async () => {
  const failure = new Error('Transaction aborted');
  let stored: CacheEntry | null = { imdb: '8.6', kp: null, expires: oneDay };
  let attempts = 0;
  const service = createPosterRatings({
    async read() { return stored; },
    async write(_key, entry) { stored = entry; },
    async clear() {
      if (++attempts === 1) throw failure;
      stored = null;
    },
  }, { async fetch() { throw new Error('Unexpected request'); } }, () => 0);
  await service.cached(media);
  await assert.rejects(service.clear(), failure);
  assert.equal((await service.cached(media)).imdb, '8.6');
  await service.clear();
  assert.equal((await service.cached(media)).imdb, null);
});

test('a failing subscriber does not block other subscribers or subsequent refreshes', async () => {
  let calls = 0;
  const scores = { imdb: '8.2', kp: null };
  const service = createPosterRatings({
    async read() { return null; }, async write() {}, async clear() {},
  }, { async fetch() { calls++; return scores; } }, () => 0);
  const delivered: Ratings[] = [];
  service.refresh(media, () => { throw new Error('Detached renderer'); });
  service.refresh(media, async () => { throw new Error('Asynchronous renderer failed'); });
  service.refresh(media, result => delivered.push(result));
  await new Promise(resolve => setImmediate(resolve));
  assert.deepEqual(delivered.map(value => value.imdb), ['8.2']);
  assert.equal((await refresh(service)).imdb, '8.2');
  assert.equal(calls, 1);
});

test('a failed lookup keeps its freshness deadline and retry window across card changes and restart', async () => {
  let time = oneDay;
  let stored: CacheEntry = { imdb: '8.1', kp: '7.9', expires: time };
  let calls = 0;
  const start = () => createPosterRatings({
    async read() { return stored; },
    async write(_key, entry) { stored = entry; },
    async clear() {},
  }, { async fetch() {
    if (++calls === 1) throw new Error('offline');
    return { imdb: '8.4', kp: '7.9' };
  } }, () => time);
  const enabled = { imdb: true, kp: true };
  const direct = { imdb: '8.2', kp: null };
  let service = start();
  await refresh(service);
  assert.equal(stored.expires, oneDay);
  assert.equal(stored.retryAfter, oneDay + 300_000);
  assert.equal(service.fresh(media, { imdb: null, kp: null }, enabled), false);
  await service.cached(media, direct);
  time += 299_999;
  service = start();
  assert.equal((await refresh(service)).imdb, '8.2');
  assert.equal(calls, 1);
  time++;
  assert.equal((await refresh(service)).imdb, '8.4');
  assert.equal(stored.retryAfter, undefined);
  assert.equal(stored.expires, time + 7 * oneDay);
});

test('the first host scores after a cold failure get their own freshness deadline', async () => {
  let time = 1000;
  let calls = 0;
  const service = createPosterRatings({
    async read() { return null; }, async write() {}, async clear() {},
  }, { async fetch() { calls++; throw new Error('offline'); } }, () => time);
  const both = { imdb: true, kp: true };
  const blank = { imdb: null, kp: null };
  await refresh(service);
  await service.cached(media, { imdb: '8.1', kp: null });
  assert.equal(service.fresh(media, blank, { imdb: true, kp: false }), true);
  assert.equal(service.fresh(media, blank, both), false);
  await refresh(service);
  assert.equal(calls, 1);
  await service.cached(media, { imdb: null, kp: '7.9' });
  time += 300_000;
  assert.equal(service.fresh(media, blank, both), true);
  await refresh(service);
  assert.equal(calls, 1);
  time = 1000 + 7 * oneDay;
  assert.equal(service.fresh(media, blank, both), false);
});

test('a delayed persistent read cannot overwrite ratings refreshed during that read', async () => {
  let confirmRead!: () => void;
  let finishRead!: (value: CacheEntry) => void;
  let finishFetch!: (value: Ratings) => void;
  const started = new Promise<void>(resolve => { confirmRead = resolve; });
  let startFetch!: () => void;
  const fetching = new Promise<void>(resolve => { startFetch = resolve; });
  let reads = 0;
  const service = createPosterRatings({
    async read() {
      if (++reads === 1) return null;
      return new Promise(resolve => { finishRead = resolve; confirmRead(); });
    },
    async write() {}, async clear() {},
  }, { fetch() {
    startFetch();
    return new Promise(resolve => { finishFetch = resolve; });
  } }, () => oneDay);
  const remote = refresh(service);
  await fetching;
  const local = service.cached(media);
  await started;
  finishFetch({ imdb: '8.4', kp: '7.9' });
  await remote;
  finishRead({ imdb: '5.0', kp: null, expires: 0 });
  assert.equal((await local).imdb, '8.4');
  assert.equal(service.peek(media).imdb, '8.4');
});

test('slow background persistence for one film does not hold up another film', async () => {
  let finishWrite!: () => void;
  let reads = 0;
  const service = createPosterRatings({
    async read() { reads++; return null; },
    async write() { await new Promise<void>(resolve => { finishWrite = resolve; }); },
    async clear() {},
  }, { async fetch() { return { imdb: '8.1', kp: '7.8' }; } }, () => 100);
  await refresh(service);
  const other = service.cached({ type: 'tv', id: media.id });
  await new Promise(resolve => setImmediate(resolve));
  try { assert.equal(reads, 2); }
  finally { finishWrite(); await other; }
});

test('unsubscribing one registration leaves another registration of the same callback active', async () => {
  let delivered = 0;
  const service = createPosterRatings({
    async read() { return null; }, async write() {}, async clear() {},
  }, { async fetch() { return { imdb: '8.1', kp: '7.8' }; } }, () => 100);
  const update = () => { delivered++; };
  const leave = service.refresh(media, update);
  service.refresh(media, update);
  leave();
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(delivered, 1);
});

test('an expired CUB value is kept when a refresh omits it', async () => {
  let time = 0;
  let scores: Ratings = { imdb: '8.5', kp: '7.5' };
  const service = createPosterRatings({
    async read() { return null; }, async write() {}, async clear() {},
  }, { async fetch() { return scores; } }, () => time);
  await service.cached(media, { imdb: '8.0', kp: '7.0' });
  time += 7 * oneDay;
  assert.equal((await refresh(service)).imdb, '8.5');
  time += 7 * oneDay;
  scores = { imdb: null, kp: '7.7' };
  const refreshed = await refresh(service);
  assert.equal(refreshed.imdb, '8.5');
  assert.equal(refreshed.kp, '7.7');
});

test('a refresh requested by a subscriber reevaluates freshness after the completed job', async () => {
  let time = 0;
  let calls = 0;
  const service = createPosterRatings({
    async read() { return null; }, async write() {}, async clear() {},
  }, { async fetch() { calls++; return { imdb: calls === 1 ? '8.1' : '8.2', kp: null }; } }, () => time);
  const next = await new Promise<Ratings>(resolve => service.refresh(media, () => {
    time += oneDay;
    service.refresh(media, resolve);
  }));
  assert.equal(next.imdb, '8.2');
  assert.equal(calls, 2);
});

test('a view can cancel a queued title during delivery before that title calls CUB', async () => {
  const started: string[] = [];
  const replies = new Map<string, (scores: Ratings) => void>();
  const service = createPosterRatings({
    async read() { return null; }, async write() {}, async clear() {},
  }, {
    fetch({ id }) {
      started.push(id);
      return new Promise(resolve => replies.set(id, resolve));
    },
  }, () => oneDay);
  const observed = { imdb: null, kp: null, expires: 0 };
  let cancelQueued!: () => void;
  service.refresh(media, () => cancelQueued(), observed);
  service.refresh({ ...media, id: '2' }, () => {}, observed);
  cancelQueued = service.refresh({ ...media, id: '3' }, () => {}, observed);
  assert.deepEqual(started, ['1', '2']);
  replies.get('1')!({ imdb: '8.1', kp: null });
  await new Promise(resolve => setImmediate(resolve));
  for (const reply of replies.values()) reply({ imdb: '8.2', kp: null });
  assert.deepEqual(started, ['1', '2']);
});

test('a refresh without scores keeps the scores that are already known', async () => {
  let stored: CacheEntry | null = { imdb: '8.1', kp: '7.9', expires: 0 };
  const service = createPosterRatings({
    async read() { return stored; },
    async write(_key, entry) { stored = entry; },
    async clear() {},
  }, { async fetch() { return { imdb: null, kp: null }; } }, () => 1000);
  const shown = await refresh(service);
  assert.deepEqual([shown.imdb, shown.kp], ['8.1', '7.9']);
  await new Promise(resolve => setImmediate(resolve));
  assert.deepEqual([stored?.imdb, stored?.kp], ['8.1', '7.9']);
});

test('a refresh with one score keeps the other known score', async () => {
  const service = createPosterRatings({
    async read() { return { imdb: '8.1', kp: '7.9', expires: 0 }; },
    async write() {},
    async clear() {},
  }, { async fetch() { return { imdb: '8.3', kp: null }; } }, () => 1000);
  const shown = await refresh(service);
  assert.deepEqual([shown.imdb, shown.kp], ['8.3', '7.9']);
});

test('a failed refresh after an unreadable store does not overwrite the stored record', async () => {
  const writes: CacheEntry[] = [];
  const service = createPosterRatings({
    async read() { throw new Error('storage stalled'); },
    async write(_key, entry) { writes.push(entry); },
    async clear() {},
  }, { async fetch() { throw new Error('offline'); } }, () => 1000);
  await refresh(service);
  await new Promise(resolve => setImmediate(resolve));
  assert.deepEqual(writes, []);
});
