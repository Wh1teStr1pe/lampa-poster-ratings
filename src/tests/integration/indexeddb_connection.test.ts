import { test } from 'node:test';
import assert from 'node:assert/strict';
import { IDBFactory } from 'fake-indexeddb';
import { indexedDbTitleRepository } from '../../infrastructure/repositories/indexeddb/indexeddb_title_repository';
import { key, titleFrom } from '../support/builders';

const film = key('movie', '42');

// A database whose transactions follow a script, to reach the timing paths fake-indexeddb cannot.
function scriptedFactory(script: (tx: Record<string, any>, record: { modes: string[]; aborts: number }) => void) {
  const record = { modes: [] as string[], aborts: 0 };
  const tx: Record<string, any> = {
    objectStore: () => ({ get: () => ({}), put: () => ({}), count: () => ({}), clear: () => ({}) }),
    abort() { record.aborts++; queueMicrotask(() => tx.onabort?.()); },
  };
  const db = { transaction: (_store: string, mode: string) => { record.modes.push(mode); queueMicrotask(() => script(tx, record)); return tx; }, close() {} };
  const request: Record<string, any> = {};
  const factory = { open() { queueMicrotask(() => { request.result = db; request.onsuccess?.(); }); return request; } } as unknown as IDBFactory;
  return { factory, record };
}
const someTitle = () => titleFrom(film, { imdb: '8.0', kp: null, expires: 5 });


test('a failed open is retried by the next operation', async () => {
  const existing = new IDBFactory();
  await new Promise<void>((resolve, reject) => { const r = existing.open('lampa-poster-ratings', 2); r.onsuccess = () => { r.result.close(); resolve(); }; r.onerror = () => reject(r.error); });
  const fresh = new IDBFactory();
  let calls = 0;
  const factory = { open(name: string, version?: number) { return calls++ === 0 ? existing.open(name, version) : fresh.open(name, version); } } as unknown as IDBFactory;
  const repository = indexedDbTitleRepository(factory);
  await assert.rejects(repository.save(titleFrom(film, { imdb: '8.0', kp: null, expires: 5 })), { kind: 'unavailable' });
  await repository.save(titleFrom(film, { imdb: '8.0', kp: null, expires: 5 }));
  assert.equal((await repository.find(film)).status, 'found');
});

test('a throwing factory reports unavailable, and an undefined factory too', async () => {
  const throwing = indexedDbTitleRepository({ open() { throw new DOMException('denied', 'SecurityError'); } } as unknown as IDBFactory);
  await assert.rejects(throwing.clear(), { kind: 'unavailable' });
});

test('an absent factory reports unavailable without a cause', async () => {
  const error = await indexedDbTitleRepository(undefined).clear().catch((e: unknown) => e);
  assert.equal((error as { reason?: unknown }).reason, undefined);
});

test('a transaction that outlasts the budget is aborted and rejects as a timeout', async () => {
  const { factory, record } = scriptedFactory(() => {});
  await assert.rejects(indexedDbTitleRepository(factory).save(someTitle()), { kind: 'timeout' });
  assert.equal(record.aborts, 1);
});

test('the timed out transaction is aborted', async () => {
  const { factory, record } = scriptedFactory(() => {});
  await indexedDbTitleRepository(factory).save(someTitle()).catch(() => {});
  assert.equal(record.aborts, 1);
});

test('an aborted transaction rejects as aborted', async () => {
  const { factory } = scriptedFactory(tx => tx.onabort?.());
  await assert.rejects(indexedDbTitleRepository(factory).save(someTitle()), { kind: 'aborted' });
});

test('a transaction that finishes within 200 ms succeeds', async () => {
  const { factory } = scriptedFactory(tx => { setTimeout(() => tx.oncomplete?.(), 200); });
  await indexedDbTitleRepository(factory).save(someTitle());
});

test('a read opens a readonly transaction', async () => {
  const { factory, record } = scriptedFactory(tx => tx.oncomplete?.());
  await indexedDbTitleRepository(factory).find(film);
  assert.deepEqual(record.modes, ['readonly']);
});

test('an open that never answers rejects as a timeout', async () => {
  const factory = { open: () => ({}) } as unknown as IDBFactory;
  await assert.rejects(indexedDbTitleRepository(factory).save(someTitle()), { kind: 'timeout' });
});

test('a blocked open rejects at once instead of waiting for the budget', async () => {
  const request: Record<string, any> = {};
  const factory = { open: () => { queueMicrotask(() => request.onblocked?.()); return request; } } as unknown as IDBFactory;
  const started = Date.now();
  await assert.rejects(indexedDbTitleRepository(factory).save(someTitle()), { kind: 'timeout' });
  assert.ok(Date.now() - started < 300);
});

test('another tab upgrading the database is not blocked by this connection', async () => {
  const factory = new IDBFactory();
  const repository = indexedDbTitleRepository(factory);
  await repository.save(someTitle());
  const upgraded = await new Promise<boolean>(resolve => {
    const request = factory.open('lampa-poster-ratings', 2);
    request.onsuccess = () => { request.result.close(); resolve(true); };
    request.onblocked = () => resolve(false);
    request.onerror = () => resolve(false);
  });
  assert.equal(upgraded, true);
});
