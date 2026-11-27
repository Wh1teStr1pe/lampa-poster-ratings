import assert from 'node:assert/strict';
import { test } from 'node:test';
import { IDBFactory, forceCloseDatabase } from 'fake-indexeddb';
import { indexedDbRatings } from '../../infrastructure/repositories/indexeddb/indexeddb_ratings';

test('the repository round-trips entries across connections and clears committed data', async () => {
  const db = new IDBFactory();
  const first = indexedDbRatings(db);
  const second = indexedDbRatings(db);
  const value = { imdb: '8.0', kp: null, expires: 1234, retryAfter: 2345 };
  assert.equal(await first.read('movie:1'), null);
  await first.write('movie:1', value);
  assert.deepEqual(await second.read('movie:1'), value);
  await second.clear();
  assert.equal(await first.read('movie:1'), null);
});

// Install the released v1 layout without calling the current repository or its schema.
async function openVersionOne(factory: IDBFactory) {
  return new Promise<IDBDatabase>((resolve, reject) => {
    const request = factory.open('lampa-poster-ratings', 1);
    request.onupgradeneeded = () => request.result.createObjectStore('ratings').createIndex('expires', 'expires');
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

test('the repository reads an existing v1 record after reopening the database', async () => {
  const factory = new IDBFactory();
  const legacy = await openVersionOne(factory);
  await new Promise<void>((resolve, reject) => {
    const tx = legacy.transaction('ratings', 'readwrite');
    tx.objectStore('ratings').put({ expires: 1700000000000, imdb: '8.6', kp: null }, 'tv:42');
    tx.oncomplete = () => resolve();
    tx.onabort = () => reject(tx.error);
  });
  legacy.close();
  assert.deepEqual(await indexedDbRatings(factory).read('tv:42'), {
    expires: 1700000000000, imdb: '8.6', kp: null,
  });
});

test('only v1 storage fields are written when an application value has additional properties', async () => {
  const factory = new IDBFactory();
  const value = { imdb: null, kp: '8.1', expires: 1000, requestId: 'application-only' };
  await indexedDbRatings(factory).write('movie:1', value);
  const db = await openVersionOne(factory);
  try {
    const stored = await new Promise<unknown>((resolve, reject) => {
      const request = db.transaction('ratings').objectStore('ratings').get('movie:1');
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    assert.deepEqual(stored, { imdb: null, kp: '8.1', expires: 1000 });
  } finally { db.close(); }
});

test('an unexpectedly closed database reopens for concurrent reads and writes', async () => {
  let database!: IDBDatabase;
  let opens = 0;
  class RecordingFactory extends IDBFactory {
    override open(name: string, version?: number) {
      opens++;
      const request = super.open(name, version);
      request.addEventListener('success', () => { database = request.result; });
      return request;
    }
  }
  const repository = indexedDbRatings(new RecordingFactory());
  const entry = { imdb: '8.0', kp: null, expires: 1234 };
  await repository.write('movie:1', entry);
  const closed = new Promise<void>(resolve => database.addEventListener('close', () => resolve(), { once: true }));
  // @ts-expect-error fake-indexeddb 6.2.8 declares a constructor but closes a database instance.
  forceCloseDatabase(database);
  await closed;
  const [read] = await Promise.all([repository.read('movie:1'), repository.write('tv:2', entry)]);
  assert.deepEqual(read, entry);
  assert.deepEqual(await repository.read('tv:2'), entry);
  assert.equal(opens, 2);
});

test('writing at the disk limit evicts the earliest expiry and keeps 10000 titles', async () => {
  const factory = new IDBFactory();
  const db = await openVersionOne(factory);
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction('ratings', 'readwrite');
    const store = tx.objectStore('ratings');
    for (let i = 0; i < 10000; i++) store.put({ imdb: '7.0', kp: null, expires: 10000 - i }, 'movie:' + i);
    tx.oncomplete = () => resolve();
    tx.onabort = () => reject(tx.error);
  });
  db.close();
  const repo = indexedDbRatings(factory);
  await repo.write('tv:42', { imdb: '8.0', kp: null, expires: 15000 });
  assert.equal(await repo.read('movie:9999'), null);
  assert.equal((await repo.read('movie:9998'))?.expires, 2);
  assert.equal((await repo.read('tv:42'))?.imdb, '8.0');
});

test('unindexed records still count toward the persistent cache limit', async () => {
  const factory = new IDBFactory();
  const db = await openVersionOne(factory);
  try {
    const tx = db.transaction('ratings', 'readwrite');
    const store = tx.objectStore('ratings');
    for (let i = 0; i < 10000; i++) store.put({ imdb: null }, 'legacy:' + i);
    await new Promise<void>((resolve, reject) => {
      tx.oncomplete = () => resolve();
      tx.onabort = () => reject(tx.error);
    });
    const repo = indexedDbRatings(factory);
    await repo.write('movie:42', { imdb: '8.0', kp: null, expires: 1000 });
    const count = db.transaction('ratings').objectStore('ratings').count();
    assert.equal(await new Promise<number>((resolve, reject) => {
      count.onsuccess = () => resolve(count.result);
      count.onerror = () => reject(count.error);
    }), 10000);
    assert.equal((await repo.read('movie:42'))?.imdb, '8.0');
  } finally { db.close(); }
});
