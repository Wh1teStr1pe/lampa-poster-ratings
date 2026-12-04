import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createCacheEpoch } from '../../../../application/session/cache_epoch';
import { concurrentLookups, createRefreshQueue } from '../../../../application/session/refresh_queue';
import type { MediaKey } from '../../../../domain/value_objects/media_key';
import { key as buildKey } from '../../../support/builders';

const key = (id: string): MediaKey => buildKey('movie', id);
const tick = () => new Promise(resolve => setImmediate(resolve));

test('one lookup per title serves every listener, and at most two run at once', async () => {
  const queue = createRefreshQueue<string>(createCacheEpoch(), { report: () => {} });
  const replies = new Map<string, (value: string) => void>();
  const started: string[] = [];
  const job = (id: string) => () => { started.push(id); return new Promise<string>(resolve => replies.set(id, resolve)); };
  const received: string[] = [];
  queue.subscribe(key('1'), value => received.push('first ' + value), job('1'));
  queue.subscribe(key('1'), value => received.push('second ' + value), job('1 again'));
  queue.subscribe(key('2'), () => {}, job('2'));
  queue.subscribe(key('3'), () => {}, job('3'));
  assert.equal(concurrentLookups, 2);
  assert.deepEqual(started, ['1', '2']);
  replies.get('1')!('8.0');
  await tick();
  assert.deepEqual(received, ['first 8.0', 'second 8.0']);
  assert.deepEqual(started, ['1', '2', '3']);
});

test('a cancelled listener is not served, a failing job serves nobody, and a reset drops listeners', async () => {
  const epoch = createCacheEpoch();
  const queue = createRefreshQueue<string>(epoch, { report: () => {} });
  const received: string[] = [];
  let finish!: (value: string) => void;
  const cancel = queue.subscribe(key('1'), value => received.push('cancelled ' + value), () => new Promise(resolve => { finish = resolve; }));
  queue.subscribe(key('1'), value => received.push('kept ' + value), async () => 'unused');
  cancel();
  finish('7.0');
  await tick();
  queue.subscribe(key('2'), value => received.push('failed ' + value), async () => { throw new Error('defect'); });
  await tick();
  let late!: (value: string) => void;
  queue.subscribe(key('3'), value => received.push('reset ' + value), () => new Promise(resolve => { late = resolve; }));
  epoch.advance();
  queue.clear();
  late('9.0');
  await tick();
  assert.deepEqual(received, ['kept 7.0']);
});

test('a cancelled running lookup is still shared with a later subscriber of the same title', async () => {
  const queue = createRefreshQueue<string>(createCacheEpoch(), { report: () => {} });
  const started: string[] = [];
  const received: string[] = [];
  let reply!: (value: string) => void;
  const cancel = queue.subscribe(key('1'), () => {}, () => { started.push('a'); return new Promise<string>(resolve => { reply = resolve; }); });
  cancel();
  queue.subscribe(key('1'), value => received.push(value), () => { started.push('b'); return Promise.resolve('b'); });
  assert.deepEqual(started, ['a']);
  reply('A');
  await tick();
  assert.deepEqual(received, ['A']);
});
