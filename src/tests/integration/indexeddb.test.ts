import assert from 'node:assert/strict';
import { test } from 'node:test';
import { IDBFactory } from 'fake-indexeddb';
import { indexedDbRatings } from '../../infrastructure/repositories/indexeddb_ratings';

test('the repository round-trips entries across connections and clears committed data', async () => {
  const db = new IDBFactory();
  const first = indexedDbRatings(db);
  const second = indexedDbRatings(db);
  const value = { imdb: '8.0', kp: null, expires: 1234 };
  assert.equal(await first.read('movie:1'), null);
  await first.write('movie:1', value);
  assert.deepEqual(await second.read('movie:1'), value);
  await second.clear();
  assert.equal(await first.read('movie:1'), null);
});
