import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { TitleRecords } from '../../../../application/session/title_store';
import { createObserveCard } from '../../../../application/use_cases/ratings/observe_card';
import { RatedTitle } from '../../../../domain/entities/rated_title';
import { defaultRatingsPolicy } from '../../../../domain/value_objects/ratings_policy';
import { key, scores, titleFrom } from '../../../support/builders';

const media = key('movie', 1);
const valid = { ticket: () => ({ valid: () => true }) };

function records(stored: RatedTitle | null) {
  const saved: RatedTitle[] = [];
  const titles: TitleRecords = {
    peek: () => undefined, current: () => undefined,
    load: async () => stored, save: title => { saved.push(title); },
  };
  return { titles, saved };
}

test('a new card score changes the title, saves it and returns its ratings', async () => {
  const { titles, saved } = records(RatedTitle.unseen(media));
  const observe = createObserveCard(titles, valid, { now: () => 100 }, defaultRatingsPolicy);
  assert.deepEqual(await observe(media, scores(8.1)), { imdb: '8.1', kp: null });
  assert.equal(saved.length, 1);
});

test('a repeated card score saves nothing', async () => {
  const { titles, saved } = records(titleFrom(media, { imdb: '8.1', kp: null, expires: 5000, lastCard: { imdb: '8.1', kp: null } }));
  const observe = createObserveCard(titles, valid, { now: () => 100 }, defaultRatingsPolicy);
  assert.deepEqual(await observe(media, scores(8.1)), { imdb: '8.1', kp: null });
  assert.equal(saved.length, 0);
});

test('an observation that outlives a reset returns no scores and saves nothing', async () => {
  const { titles, saved } = records(RatedTitle.unseen(media));
  const observe = createObserveCard(titles, { ticket: () => ({ valid: () => false }) }, { now: () => 100 }, defaultRatingsPolicy);
  assert.deepEqual(await observe(media, scores(8.1)), { imdb: null, kp: null });
  assert.equal(saved.length, 0);
});
