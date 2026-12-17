import { dispatch } from '../../../infrastructure/system/dispatch';
import { flows } from '../../../application/session/flows';
import { engine as lifecycle } from '../../../infrastructure/system/machine';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { engine } from '../../../infrastructure/system/query_engine';
import { createCacheEpoch } from '../../../application/session/cache_epoch';
import { createRefreshQueue } from '../../../application/session/refresh_queue';
import { key } from '../../support/builders';
import { settle } from '../../support/manual_scheduler';

test('reopening a card in the completion microtask cannot strand both CUB slots', async () => {
  for (let delay = 1; delay <= 10; delay++) {
    const queue = createRefreshQueue<number>(
      createCacheEpoch(),
      { report() {} },
      engine.requests(),
      flows(lifecycle).createJob,
      dispatch
    );
    const received: number[] = [];
    for (const id of [1, 2]) {
      queue.subscribe(
        key('movie', id),
        () => {},
        async () => id
      );
      for (let i = 0; i < delay; i++) await Promise.resolve();
      queue.subscribe(
        key('movie', id),
        () => {},
        async () => id
      );
      await settle(1);
    }
    for (const id of [3, 4])
      queue.subscribe(
        key('movie', id),
        value => received.push(value),
        async () => id
      );
    await settle(2);
    assert.deepEqual(received, [3, 4], 'lost slots after ' + delay + ' microtasks');
  }
});

test('reset interrupts a transport even when the cancel handle is registered late', async () => {
  const epoch = createCacheEpoch();
  const queue = createRefreshQueue<number>(epoch, { report() {} }, engine.requests(), flows(lifecycle).createJob, dispatch);
  let stop = 0;
  let reply = 0;
  queue.subscribe(key('movie', 1), () => reply++, async (_, register) => {
    await Promise.resolve();
    register?.(() => { stop++; });
    return 8;
  });
  epoch.advance();
  queue.clear();
  await settle(2);
  assert.deepEqual({ stop, reply }, { stop: 1, reply: 0 });
});

test('a scheduler refusal discards its pending attempt without retrying in a microtask loop', async () => {
  const events: string[] = [];
  let refused = 0;
  const queue = createRefreshQueue<number>(
    createCacheEpoch(), { report(event) { events.push(event.code); } }, engine.requests(), flows(lifecycle).createJob,
    capacity => {
      const pool = dispatch(capacity);
      return {
        async add(run) {
          if (refused++ === 0) throw new Error('scheduler unavailable');
          return pool.add(run);
        },
      };
    }
  );
  queue.subscribe(key('movie', 1), () => events.push('stale'), async () => 1);
  await settle(2);
  queue.subscribe(key('movie', 1), () => events.push('fresh'), async () => 2);
  await settle(2);
  assert.deepEqual(events, ['ratings_lookup.failed', 'fresh']);
});
