import { test } from 'node:test';
import assert from 'node:assert/strict';
import { selectRatings } from '../../domain/services/select_ratings';

test('combines enabled scores and gives card data priority', () => {
  const card = { imdb: '8.1', kp: null };
  const cache = { imdb: '7.1', kp: '9.0' };
  assert.deepEqual(selectRatings(card, cache, { imdb: true, kp: true }), { imdb: '8.1', kp: '9.0' });
  assert.deepEqual(selectRatings(card, cache, { imdb: false, kp: true }), { imdb: null, kp: '9.0' });
});
