import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { TitleRatings } from '../../../../application/dto/title_ratings';
import { createTrackPosterRatings, visibilityDelayMs, type TrackDependencies } from '../../../../application/use_cases/ratings/track_poster_ratings';
import { defaultRatingsPolicy } from '../../../../domain/value_objects/ratings_policy';
import { key, scores } from '../../../support/builders';
import { manualScheduler, settle } from '../../../support/manual_scheduler';

const media = key('movie', 1);
const both = { imdb: true, kp: true };

function track(overrides: Partial<TrackDependencies> = {}) {
  const timers = manualScheduler();
  const calls: string[] = [];
  const deps: TrackDependencies = {
    titles: { peek: () => undefined, hold: () => () => {} },
    epoch: { ticket: () => ({ valid: () => true }) },
    clock: { now: () => 0 }, policy: defaultRatingsPolicy, scheduler: timers.scheduler, diagnostics: { report: () => {} },
    show: () => { calls.push('show'); return { imdb: '7.0', kp: null }; },
    observe: async () => { calls.push('observe'); return { imdb: '7.0', kp: '6.0' }; },
    refresh: (_media, output) => { calls.push('refresh'); void output({ imdb: '8.0', kp: '6.5' }); return () => {}; },
    ...overrides,
  };
  return { plan: createTrackPosterRatings(deps), timers, calls };
}

test('a query without a title shows the card and does no other work', async () => {
  const { plan, timers, calls } = track();
  const shown: TitleRatings[] = [];
  const tracking = plan({ media: null, card: scores(7), selection: both, enrich: true }).start({ show: r => shown.push(r), isCurrent: () => true });
  await settle(); timers.runDue(); await settle();
  assert.deepEqual([calls, shown.length, tracking.pending], [['show'], 1, false]);
});

test('a title is observed at once and refreshed after the visibility delay, drawing only enabled sources', async () => {
  const { plan, timers, calls } = track();
  const shown: TitleRatings[] = [];
  const query = plan({ media, card: scores(7), selection: { imdb: true, kp: false }, enrich: true });
  const tracking = query.start({ show: r => shown.push(r), isCurrent: () => true });
  await settle();
  assert.deepEqual(calls, ['show', 'observe']);
  timers.advance(visibilityDelayMs);
  await settle();
  assert.deepEqual(calls, ['show', 'observe', 'refresh']);
  assert.deepEqual(shown.slice(1), [{ imdb: '7.0', kp: null }, { imdb: '8.0', kp: null }]);
  assert.equal(tracking.pending, false);
});

test('a plan keeps a pending tracking, and without a refresh keeps any tracking', () => {
  const { plan } = track();
  const refreshing = plan({ media, card: scores(), selection: both, enrich: true });
  const reading = plan({ media, card: scores(), selection: both, enrich: false });
  const pending = { pending: true, redraw() {}, dispose() {} };
  const done = { ...pending, pending: false };
  assert.deepEqual([refreshing.keeps(pending), refreshing.keeps(done), reading.keeps(done)], [true, false, true]);
});
