import { test } from 'node:test';
import assert from 'node:assert/strict';
import { defaultRatingsPolicy, lookupFreshness, policyFor } from '../../../domain/value_objects/ratings_policy';
import { mediaKeyFromCatalog as resolveMediaKey, parseMediaKey, mediaKeyId } from '../../../domain/value_objects/media_key';
import { hasAllOf, hasSelected, pick } from '../../../domain/value_objects/ratings';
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
  assert.equal(hasAllOf(scores(8, 7), ['imdb', 'kp']), true);
  assert.equal(hasAllOf(scores(8), ['imdb', 'kp']), false);
  assert.equal(hasAllOf(scores(8), ['imdb']), true);
  assert.equal(hasSelected(scores(8), { imdb: true, kp: false }), true);
  assert.equal(hasSelected(scores(8), { imdb: true, kp: true }), false);
  assert.deepEqual(pick(scores(8, 7), { imdb: false, kp: true }), scores(null, 7));
});

const tmdbCatalogs = ['cub', 'tmdb'];

test('a foreign catalog may supply an explicit TMDB ID but never use its own ID', () => {
  assert.deepEqual(resolveMediaKey({ type: 'tv', tmdbId: 42, catalogId: 99, catalog: 'other' }, tmdbCatalogs), { type: 'tv', id: '42' });
  assert.equal(resolveMediaKey({ type: 'movie', tmdbId: null, catalogId: 99, catalog: 'other' }, tmdbCatalogs), null);
  for (const catalog of [null, '', 'cub', 'tmdb']) {
    assert.deepEqual(resolveMediaKey({ type: 'movie', tmdbId: null, catalogId: 99, catalog }, tmdbCatalogs), { type: 'movie', id: '99' });
  }
});

test('a lookup is complete relative to the sources its provider supplies', () => {
  const imdbOnly = policyFor(['imdb']);
  assert.equal(lookupFreshness(imdbOnly, scores(8), 0).expiresAt, imdbOnly.completeLookupMs);
  assert.equal(lookupFreshness(defaultRatingsPolicy, scores(8), 0).expiresAt, defaultRatingsPolicy.incompleteLookupMs);
});

test('scientific and hexadecimal notations are not scores', () => {
  assert.equal(parseScore('1e1'), null);
  assert.equal(parseScore('0x5'), null);
});

test('an explicit TMDB ID of zero does not fall back to the catalog ID', () => {
  assert.equal(resolveMediaKey({ type: 'movie', tmdbId: 0, catalogId: 99, catalog: null }, tmdbCatalogs), null);
});
