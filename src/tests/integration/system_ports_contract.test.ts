import { RequestError } from '../../application/ports/system/query_engine';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { Clock } from '../../application/ports/system/clock';
import type { Diagnostics } from '../../application/ports/system/diagnostics';
import type { Scheduler } from '../../application/ports/system/scheduler';
import { browserScheduler } from '../../infrastructure/system/browser_scheduler';
import { consoleDiagnostics } from '../../infrastructure/system/console_diagnostics';
import { systemClock } from '../../infrastructure/system/system_clock';
import { manualScheduler } from '../support/manual_scheduler';
import type { Channel } from '../../application/ports/system/channel';
import { signalChannel } from '../../infrastructure/system/signal_channel';

const schedulers: Record<string, () => { scheduler: Scheduler; elapse: (ms: number) => Promise<void> }> = {
  browser: () => ({ scheduler: browserScheduler, elapse: ms => new Promise(resolve => setTimeout(resolve, ms + 5)) }),
  'test fake': () => {
    const timers = manualScheduler();
    return { scheduler: timers.scheduler, elapse: async ms => { timers.advance(ms); } };
  },
};

for (const [name, create] of Object.entries(schedulers)) {
  test(name + ' scheduler runs work once after its delay unless cancelled', async () => {
    const { scheduler, elapse } = create();
    const runs: string[] = [];
    scheduler.after(10, () => runs.push('kept'));
    const cancel = scheduler.after(10, () => runs.push('cancelled'));
    cancel();
    await elapse(1);
    assert.deepEqual(runs, []);
    await elapse(9);
    await elapse(10);
    assert.deepEqual(runs, ['kept']);
  });
}

test('the system clock reads the current time and console diagnostics write one debug line', () => {
  const before = Date.now();
  const clock: Clock = systemClock;
  const now = clock.now();
  assert.ok(now >= before && now <= Date.now());
  const lines: unknown[] = [];
  const original = console.debug;
  console.debug = (...args: unknown[]) => { lines.push(args.join(' ')); };
  const diagnostics: Diagnostics = consoleDiagnostics;
  try { diagnostics.report({ code: 'ratings_storage.timeout', detail: 'tx' }); }
  finally { console.debug = original; }
  assert.deepEqual(lines, ['[poster-ratings] ratings_storage.timeout: tx']);
});


test('signals notify current observers only, including identical successive events', () => {
  const channel: Channel<number> = signalChannel();
  const values: number[] = [];
  channel.send(1);
  const stop = channel.listen(n => values.push(n));
  channel.send(2);
  channel.send(2);
  stop(); stop();
  channel.send(3);
  assert.deepEqual(values, [2, 2]);
});

test('a broken debug console cannot throw into recovery or cancellation', () => {
  const original = console.debug;
  console.debug = () => { throw new Error('host logging unavailable'); };
  try { consoleDiagnostics.report({ code: 'ratings_lookup.failed' }); }
  finally { console.debug = original; }
});

test('the browser scheduler reports a typed refusal when a host timer cannot start', () => {
  const schedule = globalThis.setTimeout;
  let error: unknown;
  try {
    Object.defineProperty(globalThis, 'setTimeout', { configurable: true, writable: true, value: () => { throw Error('host'); } });
    browserScheduler.after(1, () => {});
  } catch (reason) { error = reason; }
  finally { globalThis.setTimeout = schedule; }
  assert.ok(error instanceof RequestError && error.code() === 'request.failed');
});

import { sessionDiagnostics } from '../../infrastructure/system/session_diagnostics';

test('diagnostics ignore invalid samples and leave an existing host reader intact', () => {
  const target = { lampaPosterRatingsMetrics: () => 'original' };
  const existing = sessionDiagnostics(consoleDiagnostics, target);
  existing.measure?.('failures', NaN);
  assert.equal(target.lampaPosterRatingsMetrics(), 'original');
  const fresh = {} as { lampaPosterRatingsMetrics(): unknown };
  sessionDiagnostics(consoleDiagnostics, fresh).measure?.('queueMs', Infinity);
  assert.deepEqual(fresh.lampaPosterRatingsMetrics(), {});
});

test('stopping a subscriber during a grouped delivery discards its pending messages', () => {
  const a = signalChannel<number>(), b = signalChannel<number>();
  const seen: number[] = [];
  const stop = b.listen(value => { seen.push(value); stop(); });
  const release = a.listen(() => { b.send(1); b.send(2); });
  a.send(1);
  b.send(3);
  assert.deepEqual(seen, [1]);
  release();
});
