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
