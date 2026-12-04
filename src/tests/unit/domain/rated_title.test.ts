import { test } from 'node:test';
import assert from 'node:assert/strict';
import { RatedTitle } from '../../../domain/entities/rated_title';
import type { MediaKey } from '../../../domain/value_objects/media_key';
import { defaultRatingsPolicy as policy, policyFor } from '../../../domain/value_objects/ratings_policy';
import { flatten, scores, titleFrom } from '../../support/builders';

const key: MediaKey = { type: 'movie', id: '1' };
const day = 86_400_000;
const both = { imdb: true, kp: true };

test('the first card scores seed a title for a week and mark a partial card', () => {
  const title = RatedTitle.unseen(key);
  assert.equal(title.observeCard(scores(8.1), 100, policy), true);
  assert.deepEqual(flatten(title), { imdb: '8.1', kp: null, expires: 100 + 7 * day, partialCard: true, lastCard: { imdb: '8.1', kp: null } });
  assert.equal(title.lookupVerdict(200), 'due');
  assert.equal(title.satisfies(scores(8.1), { imdb: true, kp: false }, 200), true);
  assert.equal(title.satisfies(scores(8.1), both, 200), false);
});

test('a card is partial only for sources a lookup can supply', () => {
  const title = RatedTitle.unseen(key);
  title.observeCard(scores(8.1), 100, policyFor(['imdb']));
  assert.equal(flatten(title).partialCard, undefined);
});

test('a repeated card score changes nothing and a later card keeps the scheduled lookup', () => {
  const title = titleFrom(key, { imdb: '8.4', kp: '7.5', expires: 5000, lastCard: { imdb: '8.1', kp: null } });
  assert.equal(title.observeCard(scores(8.1), 100, policy), false);
  assert.deepEqual(title.withCard(scores(8.1)), scores(8.4, 7.5));
  assert.equal(title.observeCard(scores(8.2), 100, policy), true);
  assert.deepEqual(flatten(title), { imdb: '8.2', kp: '7.5', expires: 5000, lastCard: { imdb: '8.2', kp: null } });
});

test('a lookup fills a partial card, keeps omitted scores and lasts by completeness', () => {
  const partial = RatedTitle.unseen(key);
  partial.observeCard(scores(8.1), 0, policy);
  partial.completeLookup(scores(7.0, 9.0), partial.beginLookup(), 10, policy);
  assert.deepEqual(flatten(partial), { imdb: '8.1', kp: '9.0', expires: 10 + 7 * day, lastCard: { imdb: '8.1', kp: null } });
  const stale = titleFrom(key, { imdb: '8.1', kp: '7.9', expires: 0 });
  stale.completeLookup(scores(null, 8.0), stale.beginLookup(), 10, policy);
  assert.deepEqual(flatten(stale), { imdb: '8.1', kp: '8.0', expires: 10 + day });
});

test('a card score observed while a lookup is in flight wins over the lookup', () => {
  const title = titleFrom(key, { imdb: '7.0', kp: null, expires: 0, lastCard: { imdb: '7.0', kp: null } });
  const baseline = title.beginLookup();
  title.observeCard(scores(7.5), 5, policy);
  title.completeLookup(scores(8.0, 6.0), baseline, 10, policy);
  assert.deepEqual([title.ratings.imdb, title.ratings.kp], ['7.5', '6.0']);
});

test('a failed lookup keeps scores and freshness and backs off for five minutes', () => {
  const title = titleFrom(key, { imdb: '8.1', kp: '7.9', expires: 1000 });
  title.failLookup(2000, policy);
  assert.deepEqual(flatten(title), { imdb: '8.1', kp: '7.9', expires: 1000, retryAfter: 2000 + 300_000 });
  assert.equal(title.lookupVerdict(2000 + 299_999), 'backoff');
  assert.equal(title.lookupVerdict(2000 + 300_000), 'due');
  assert.equal(titleFrom(key, { imdb: '8.1', kp: '7.9', expires: 5000 }).lookupVerdict(4999), 'fresh');
});

test('a snapshot does not change when the title changes later', () => {
  const title = titleFrom(key, { imdb: '8.1', kp: null, expires: 1000 });
  const before = title.snapshot();
  title.failLookup(2000, policy);
  assert.equal(before.retry, null);
});
