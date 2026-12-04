import { test } from 'node:test';
import assert from 'node:assert/strict';
import { RatedTitle } from '../../../domain/entities/rated_title';
import type { MediaKey } from '../../../domain/value_objects/media_key';
import { defaultRatingsPolicy as policy } from '../../../domain/value_objects/ratings_policy';
import { flatten, scores, titleFrom } from '../../support/builders';

const key: MediaKey = { type: 'movie', id: '1' };
const day = 86_400_000;
const both = { imdb: true, kp: true };

test('the first card scores seed a title for a week and mark a partial card', () => {
  const seeded = RatedTitle.unseen(key).observeCard(scores(8.1), 100, policy);
  assert.deepEqual(flatten(seeded), { imdb: '8.1', kp: null, expires: 100 + 7 * day, partialCard: true, lastCard: { imdb: '8.1', kp: null } });
  assert.equal(seeded.lookupVerdict(200), 'due');
  assert.equal(seeded.satisfies(scores(8.1), { imdb: true, kp: false }, 200), true);
  assert.equal(seeded.satisfies(scores(8.1), both, 200), false);
});

test('a repeated card score changes nothing and a later card keeps the scheduled lookup', () => {
  const title = titleFrom(key, { imdb: '8.4', kp: '7.5', expires: 5000, lastCard: { imdb: '8.1', kp: null } });
  assert.equal(title.observeCard(scores(8.1), 100, policy), title);
  assert.deepEqual(title.displayWith(scores(8.1)), scores(8.4, 7.5));
  const changed = title.observeCard(scores(8.2), 100, policy);
  assert.deepEqual(flatten(changed), { imdb: '8.2', kp: '7.5', expires: 5000, lastCard: { imdb: '8.2', kp: null } });
});

test('a lookup fills a partial card, keeps omitted scores and lasts by completeness', () => {
  const partial = RatedTitle.unseen(key).observeCard(scores(8.1), 0, policy);
  const filled = partial.completeLookup(scores(7.0, 9.0), partial.beginLookup(), 10, policy);
  assert.deepEqual(flatten(filled), { imdb: '8.1', kp: '9.0', expires: 10 + 7 * day, lastCard: { imdb: '8.1', kp: null } });
  const stale = titleFrom(key, { imdb: '8.1', kp: '7.9', expires: 0 });
  const partialLookup = stale.completeLookup(scores(null, 8.0), stale.beginLookup(), 10, policy);
  assert.deepEqual(flatten(partialLookup), { imdb: '8.1', kp: '8.0', expires: 10 + day });
});

test('a card score observed while a lookup is in flight wins over the lookup', () => {
  const before = titleFrom(key, { imdb: '7.0', kp: null, expires: 0, lastCard: { imdb: '7.0', kp: null } });
  const baseline = before.beginLookup();
  const during = before.observeCard(scores(7.5), 5, policy);
  const done = during.completeLookup(scores(8.0, 6.0), baseline, 10, policy);
  assert.deepEqual([done.ratings.imdb, done.ratings.kp], ['7.5', '6.0']);
});

test('a failed lookup keeps scores and freshness and backs off for five minutes', () => {
  const title = titleFrom(key, { imdb: '8.1', kp: '7.9', expires: 1000 });
  const failed = title.failLookup(2000, policy);
  assert.deepEqual(flatten(failed), { imdb: '8.1', kp: '7.9', expires: 1000, retryAfter: 2000 + 300_000 });
  assert.equal(failed.lookupVerdict(2000 + 299_999), 'backoff');
  assert.equal(failed.lookupVerdict(2000 + 300_000), 'due');
  assert.equal(titleFrom(key, { imdb: '8.1', kp: '7.9', expires: 5000 }).lookupVerdict(4999), 'fresh');
});
