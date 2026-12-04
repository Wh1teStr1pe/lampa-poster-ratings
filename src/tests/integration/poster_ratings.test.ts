import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { MediaKey } from '../../domain/value_objects/media_key';
import { cubRatings, type CubRequest } from '../../infrastructure/external/cub/ratings_source';

const connection = (createRequest: () => CubRequest) =>
  ({ domain: () => 'cub.example', apiKey: () => 'test', language: () => 'ru', createRequest });
import { scores } from '../support/builders';
import { createCore } from '../support/core';
import { memoryRepository } from '../support/entry_repository';
import { settle } from '../support/manual_scheduler';

test('two posters share a CUB request, the remaining poster receives its result, and a later session reads the cache', async () => {
  const storage = memoryRepository();
  let requests = 0;
  let reply!: (data: unknown) => void;
  let started!: () => void;
  const sending = new Promise<void>(resolve => { started = resolve; });
  const source = cubRatings(connection(() => ({
    native(_url, success) { requests++; reply = success; started(); },
  })));
  const media: MediaKey = { id: '42', type: 'tv' };
  const core = createCore(storage.repository, source, () => 1000);
  let removedUpdates = 0;
  const remove = core.refresh(media, () => removedUpdates++);
  const shown = new Promise<void>(resolve => core.refresh(media, ratings => {
    assert.equal(ratings.imdb, '8.5');
    resolve();
  }));
  await sending;
  remove();
  reply({ id: 42, imdb_rating: 8.5, kp_rating: 7 });
  await shown;
  assert.equal(removedUpdates, 0);
  await settle();
  const next = createCore(storage.repository, source, () => 2000);
  assert.equal((await next.refreshed(media)).kp, '7.0');
  assert.equal(requests, 1);
});

test('returning to a loaded poster can draw the stored scores synchronously', async () => {
  const media: MediaKey = { id: '7', type: 'movie' };
  const storage = memoryRepository({ 'movie:7': { imdb: '7.8', kp: null, expires: 5000 } });
  const core = createCore(storage.repository, { async fetch() { throw new Error('Unexpected request'); } }, () => 1000);
  await core.observe(media, scores());
  assert.equal(core.peek(media).imdb, '7.8');
  await core.clear();
  assert.equal(core.peek(media).imdb, null);
});

test('a plain TMDB redirect from CUB keeps the stale scores that a poster already shows', async () => {
  const storage = memoryRepository({ 'movie:603': { imdb: '8.7', kp: '8.5', expires: 0 } });
  const source = cubRatings(connection(() => ({
    native(_url, success) { success({ id: 603, title: 'The Matrix', vote_average: 8.2 }); },
  })));
  const core = createCore(storage.repository, source, () => 1000);
  const shown = await core.refreshed({ type: 'movie', id: '603' });
  assert.deepEqual([shown.imdb, shown.kp], ['8.7', '8.5']);
  await settle();
  assert.deepEqual([storage.entries.get('movie:603')?.imdb, storage.entries.get('movie:603')?.kp], ['8.7', '8.5']);
});
