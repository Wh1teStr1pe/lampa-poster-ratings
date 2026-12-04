import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createPosterRatings } from '../../application/use_cases/poster_ratings';
import { cubRatings } from '../../infrastructure/cub/ratings_source';
import type { CacheEntry } from '../../application/ports/ratings_repository';

test('two posters share a CUB request, the remaining poster receives its result, and a later session reads the cache', async () => {
  const entries = new Map<string, CacheEntry>();
  const repository = {
    async read(key: string) { return entries.get(key) ?? null; },
    async write(key: string, entry: CacheEntry) { entries.set(key, entry); },
    async clear() { entries.clear(); },
  };
  let requests = 0;
  let reply!: (data: unknown) => void;
  let started!: () => void;
  const sending = new Promise<void>(resolve => { started = resolve; });
  const source = cubRatings(() => 'cub.example', () => 'test', () => 'ru', () => ({
    native(_url, success) { requests++; reply = success; started(); },
  }));
  const media = { id: '42', type: 'tv' } as const;
  const service = createPosterRatings(repository, source, () => 1000);
  let removedUpdates = 0;
  const remove = service.refresh(media, () => removedUpdates++);
  const shown = new Promise<void>(resolve => service.refresh(media, ratings => {
    assert.equal(ratings.imdb, '8.5');
    resolve();
  }));
  await sending;
  remove();
  reply({ id: 42, imdb_rating: 8.5, kp_rating: 7 });
  await shown;
  assert.equal(removedUpdates, 0);
  const next = createPosterRatings(repository, source, () => 2000);
  await new Promise<void>(resolve => next.refresh(media, ratings => {
    assert.equal(ratings.kp, '7.0');
    resolve();
  }));
  assert.equal(requests, 1);
});

test('returning to a loaded poster can draw the cached scores synchronously', async () => {
  const media = { id: '7', type: 'movie' } as const;
  const stored = { imdb: '7.8', kp: null, expires: 5000 };
  const service = createPosterRatings(
    { async read() { return stored; }, async write() {}, async clear() {} },
    { async fetch() { throw new Error('Unexpected request'); } },
    () => 1000,
  );
  await service.cached(media);
  assert.equal(service.peek(media).imdb, '7.8');
  await service.clear();
  assert.equal(service.peek(media).imdb, null);
});

test('a plain TMDB redirect from CUB keeps the stale scores that a poster already shows', async () => {
  const entries = new Map<string, CacheEntry>([['movie:603', { imdb: '8.7', kp: '8.5', expires: 0 }]]);
  const repository = {
    async read(key: string) { return entries.get(key) ?? null; },
    async write(key: string, entry: CacheEntry) { entries.set(key, entry); },
    async clear() { entries.clear(); },
  };
  const source = cubRatings(() => 'cub.example', () => 'test', () => 'ru', () => ({
    native(_url, success) { success({ id: 603, title: 'The Matrix', vote_average: 8.2 }); },
  }));
  const service = createPosterRatings(repository, source, () => 1000);
  const shown = await new Promise<{ imdb: string | null; kp: string | null }>(resolve =>
    service.refresh({ type: 'movie', id: '603' }, resolve));
  assert.deepEqual([shown.imdb, shown.kp], ['8.7', '8.5']);
  await new Promise(resolve => setImmediate(resolve));
  assert.deepEqual([entries.get('movie:603')?.imdb, entries.get('movie:603')?.kp], ['8.7', '8.5']);
});
