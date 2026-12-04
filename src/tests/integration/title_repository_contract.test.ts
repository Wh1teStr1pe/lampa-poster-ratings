import { test } from 'node:test';
import assert from 'node:assert/strict';
import { IDBFactory } from 'fake-indexeddb';
import type { RatedTitleRepository } from '../../application/ports/title_repository';
import type { MediaKey } from '../../domain/value_objects/media_key';
import { indexedDbTitleRepository } from '../../infrastructure/repositories/indexeddb/indexeddb_title_repository';
import { flatten, titleFrom, type FlatEntry } from '../support/builders';
import { memoryRepository } from '../support/entry_repository';

// Every repository implementation must pass the same contract.
const implementations: Record<string, () => RatedTitleRepository> = {
  IndexedDB: () => indexedDbTitleRepository(new IDBFactory()),
  'test fake': () => memoryRepository().repository,
};

const film: MediaKey = { type: 'movie', id: '42' };
const series: MediaKey = { type: 'tv', id: '42' };
const full: FlatEntry = { imdb: '8.1', kp: null, expires: 1000, retryAfter: 2000, partialCard: true, lastCard: { imdb: '8.1', kp: null } };

for (const [name, create] of Object.entries(implementations)) {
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
}
