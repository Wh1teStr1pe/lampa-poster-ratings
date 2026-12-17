import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createCacheEpoch } from '../../../application/session/cache_epoch';
import { preloadScope } from '../../../application/session/preload_scope';
import { createPreloadRatings } from '../../../application/use_cases/ratings/preload_ratings';
import type { ListRefresh } from '../../../application/use_cases/ratings/refresh_title_ratings';
import { defaultRatingsPolicy as policy } from '../../../domain/value_objects/ratings_policy';
import { key, scores, titleFrom } from '../../support/builders';
import { settle } from '../../support/manual_scheduler';

const movie = key('movie', 1);
const selection = { imdb: true, kp: true };
const query = { media: movie, selection, card: scores(), enrich: true };
const clock = { now: () => 1 };

test('a synchronous refresh can finish a list item without a failed lookup or retained subscription', async () => {
  for (const outcome of ['success', 'refused']) {
    const errors: string[] = [];
    let detached = 0;
    const diagnostics = { report(error: { code: string }) { errors.push(error.code); } };
    const scope = preloadScope(createCacheEpoch(), diagnostics, clock);
    const refresh: ListRefresh = (_key, output, _priority, failed) => {
      if (outcome === 'success') output(scores(7));
      else failed();
      return () => { detached++; };
    };
    const preload = createPreloadRatings({ peek: () => undefined, needsRecovery: () => false },
      async () => scores(), refresh, scope, clock, policy, diagnostics);
    const stop = preload([query]);
    await settle();
    assert.deepEqual(errors, []);
    stop();
    assert.equal(detached, 0, 'completed work is already released by its owner');
  }
});

test('only the first active completion counts as a useful sample and closing stops only unfinished work', async () => {
  for (const mode of ['complete', 'unchanged', 'stale', 'closed', 'evicted']) {
    const metrics: string[] = [];
    let ready = false, detach = 0;
    let finish!: () => void;
    const diagnostics = { report() {}, measure(name: string) { metrics.push(name); } };
    const scope = preloadScope(createCacheEpoch(), diagnostics, clock);
    const title = titleFrom(movie, { imdb: '7.0', kp: '8.0', expires: mode === 'stale' ? 0 : 20 });
    const preload = createPreloadRatings({
      peek: () => ready && mode !== 'evicted' ? title : undefined,
      needsRecovery: () => false,
    }, async () => mode === 'unchanged' ? title.ratings : scores(), (_media, done, priority) => {
      assert.equal(priority?.(), 'background');
      finish = () => { ready = true; done(title.ratings); };
      return () => { detach++; };
    }, scope, clock, policy, diagnostics);
    const stop = preload([query]);
    await settle();
    if (mode === 'closed') stop();
    finish();
    finish();
    scope.displayed(movie);
    stop();
    await settle();
    assert.equal(detach, mode === 'closed' ? 1 : 0);
    const expected = mode === 'complete' ? ['backgroundSamples', 'backgroundUseful', 'backgroundViewed'] :
      mode === 'unchanged' ? ['backgroundSamples'] : [];
    assert.deepEqual(metrics, expected, mode);
  }
});
