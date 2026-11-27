import assert from 'node:assert/strict';
import { test } from 'node:test';
import { cubRatings } from '../../infrastructure/cub/ratings_source';

function lookup(payload: unknown) {
  const source = cubRatings(() => 'cub.example', () => 'test', () => ({
    native(_url, success) { success(payload); },
  }));
  return source.fetch({ type: 'movie', id: '42' });
}

test('CUB rejects malformed or different IDs even if coercion would match the movie', async () => {
  for (const id of [[42], {}, null, false, 43, '042']) {
    await assert.rejects(lookup({ id, imdb_rating: 9 }), /CUB lookup failed/);
  }
});

test('CUB accepts matching string and number IDs and distinguishes missing scores from failures', async () => {
  assert.deepEqual(await lookup({ id: 42, kp_rating: 8 }), { imdb: null, kp: '8.0' });
  assert.deepEqual(await lookup({ id: '42' }), { imdb: null, kp: null });
});
