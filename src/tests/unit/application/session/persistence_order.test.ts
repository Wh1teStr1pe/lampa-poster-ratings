import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createPersistenceOrder } from '../../../../application/session/persistence_order';

function gate() {
  let open!: () => void;
  const opened = new Promise<void>(resolve => { open = resolve; });
  return { open, opened };
}

test('a read waits for pending writes of its title but not of another title', async () => {
  const order = createPersistenceOrder();
  const write = gate();
  const events: string[] = [];
  void order.write('a', () => write.opened.then(() => { events.push('write a'); }));
  void order.readable('b').then(() => events.push('read b'));
  void order.readable('a').then(() => events.push('read a'));
  await new Promise(resolve => setImmediate(resolve));
  assert.deepEqual(events, ['read b']);
  write.open();
  await new Promise(resolve => setImmediate(resolve));
  assert.deepEqual(events, ['read b', 'write a', 'read a']);
});

test('a reset runs after earlier writes, later reads wait for it, and a failure blocks nothing', async () => {
  const order = createPersistenceOrder();
  const events: string[] = [];
  const failed = order.write('a', async () => { events.push('write a'); throw new Error('aborted'); });
  const reset = order.reset(async () => { events.push('reset'); });
  void order.readable('a').then(() => events.push('read a'));
  await assert.rejects(failed);
  await reset;
  await new Promise(resolve => setImmediate(resolve));
  assert.deepEqual(events, ['write a', 'reset', 'read a']);
});
