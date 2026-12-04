import { test } from 'node:test';
import assert from 'node:assert/strict';
import { IDBFactory } from 'fake-indexeddb';
import { RatingsStorageError, type RatedTitleRepository } from '../../application/ports/repositories/title_repository';
import type { MediaKey } from '../../domain/value_objects/media_key';
import { defaultRatingsPolicy } from '../../domain/value_objects/ratings_policy';
import { indexedDbTitleRepository } from '../../infrastructure/repositories/indexeddb/indexeddb_title_repository';
import { flatten, titleFrom, type FlatEntry } from '../support/builders';
import { entryRepository, memoryRepository } from '../support/entry_repository';

// Every repository implementation must pass the same contract.
const implementations: Record<string, { working(): RatedTitleRepository; failing(): RatedTitleRepository }> = {
  IndexedDB: {
    working: () => indexedDbTitleRepository(new IDBFactory()),
    failing: () => indexedDbTitleRepository(undefined),
  },
  'IndexedDB with a throwing factory': {
    working: () => indexedDbTitleRepository(new IDBFactory()),
    failing: () => indexedDbTitleRepository({ open() { throw new DOMException('denied', 'SecurityError'); } } as unknown as IDBFactory),
  },
  'test fake': {
    working: () => memoryRepository().repository,
    failing: () => entryRepository({
      read() { throw new Error('storage failed'); },
      write() { throw new Error('storage failed'); },
      clear() { throw new Error('storage failed'); },
    }),
  },
};

const film: MediaKey = { type: 'movie', id: '42' };
const series: MediaKey = { type: 'tv', id: '42' };
const full: FlatEntry = { imdb: '8.1', kp: null, expires: 1000, retryAfter: 2000, partialCard: true, lastCard: { imdb: '8.1', kp: null } };

for (const [name, { working: create, failing }] of Object.entries(implementations)) {
  test(name + ' stores titles by media key, overwrites them and clears them', async () => {
    const repository = create();
    assert.deepEqual(await repository.find(film), { status: 'absent' });
    await repository.save(titleFrom(film, full));
    const found = await repository.find(film);
    assert.equal(found.status, 'found');
    if (found.status === 'found') assert.deepEqual(flatten(found.title), full);
    assert.deepEqual(await repository.find(series), { status: 'absent' });
    await repository.save(titleFrom(film, { imdb: '8.3', kp: '7.0', expires: 3000 }));
    const replaced = await repository.find(film);
    assert.deepEqual(replaced.status === 'found' && flatten(replaced.title), { imdb: '8.3', kp: '7.0', expires: 3000 });
    await repository.clear();
    assert.deepEqual(await repository.find(film), { status: 'absent' });
  });

  test(name + ' stores the title as it was when save was called', async () => {
    const repository = create();
    const title = titleFrom(film, { imdb: '8.1', kp: null, expires: 1000 });
    const saving = repository.save(title);
    title.failLookup(2000, defaultRatingsPolicy);
    await saving;
    const found = await repository.find(film);
    assert.deepEqual(found.status === 'found' && flatten(found.title), { imdb: '8.1', kp: null, expires: 1000 });
  });

  test(name + ' reports a failed read as unavailable and rejects failed writes and resets', async () => {
    const repository = failing();
    assert.deepEqual(await repository.find(film), { status: 'unavailable' });
    await assert.rejects(repository.save(titleFrom(film, full)), RatingsStorageError);
    await assert.rejects(repository.clear(), RatingsStorageError);
  });
}
