import { test } from 'node:test';
import assert from 'node:assert/strict';
import { resolveMediaKey } from '../../../domain/services/catalog_identity';
import { parseMediaKey, mediaKeyId } from '../../../domain/value_objects/media_key';
import { hasSelected, isComplete, pick } from '../../../domain/value_objects/ratings';
import { parseScore } from '../../../domain/value_objects/score';
import { scores } from '../../support/builders';

test('a score is a one-decimal value from 1 through 10', () => {
  assert.deepEqual([8, '8,15', ' 7.0 ', '10', 1].map(parseScore), ['8.0', '8.2', '7.0', '10.0', '1.0']);
  for (const raw of [0, 0.9, 10.1, '-5', '8a', '', null, undefined, {}, NaN]) assert.equal(parseScore(raw), null);
});

test('a media key needs a positive decimal TMDB ID and keeps films and series apart', () => {
  assert.equal(mediaKeyId(parseMediaKey('movie', 42)!), 'movie:42');
  assert.notEqual(mediaKeyId(parseMediaKey('tv', '42')!), 'movie:42');
  for (const raw of [0, '042', -1, 4.2, '', null, [42]]) assert.equal(parseMediaKey('movie', raw), null);
});

test('ratings report completeness and the selected sources', () => {
  assert.equal(isComplete(scores(8, 7)), true);
  assert.equal(isComplete(scores(8)), false);
  assert.equal(hasSelected(scores(8), { imdb: true, kp: false }), true);
  assert.equal(hasSelected(scores(8), { imdb: true, kp: true }), false);
  assert.deepEqual(pick(scores(8, 7), { imdb: false, kp: true }), scores(null, 7));
});

test('a foreign catalog may supply an explicit TMDB ID but never use its own ID', () => {
  assert.deepEqual(resolveMediaKey({ type: 'tv', tmdbId: 42, catalogId: 99, catalog: 'other' }), { type: 'tv', id: '42' });
  assert.equal(resolveMediaKey({ type: 'movie', tmdbId: null, catalogId: 99, catalog: 'other' }), null);
  for (const catalog of [null, '', 'cub', 'tmdb']) {
    assert.deepEqual(resolveMediaKey({ type: 'movie', tmdbId: null, catalogId: 99, catalog }), { type: 'movie', id: '99' });
  }
});
