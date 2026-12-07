import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { DiagnosticEvent } from '../../../../application/ports/system/diagnostics';
import { createCacheEpoch } from '../../../../application/session/cache_epoch';
import { createPersistenceOrder } from '../../../../application/session/persistence_order';
import { createTitleMemory } from '../../../../application/session/title_memory';
import { createTitleStore } from '../../../../application/session/title_store';
import { createUnreadableTitles } from '../../../../application/session/unreadable_titles';
import { RatedTitle } from '../../../../domain/entities/rated_title';
import { key, type FlatEntry } from '../../../support/builders';
import { entryRepository, type EntryHooks } from '../../../support/entry_repository';

const media = key('movie', 1);

function store(hooks: EntryHooks) {
  const events: DiagnosticEvent[] = [];
  const titles = createTitleStore({
    repository: entryRepository(hooks), epoch: createCacheEpoch(), memory: createTitleMemory(),
    unreadable: createUnreadableTitles(), order: createPersistenceOrder(), diagnostics: { report: event => { events.push(event); } },
  });
  return { titles, events };
}

test('an absent title is remembered as unseen, so the next load reads nothing', async () => {
  let reads = 0;
  const { titles } = store({ read: () => { reads++; return null; } });
  assert.deepEqual((await titles.load(media))?.ratings, { imdb: null, kp: null });
  await titles.load(media);
  assert.equal(reads, 1);
});

test('an unreadable title is reported once and its writes are held back until a read succeeds', async () => {
  let failing = true;
  const writes: string[] = [];
  const { titles, events } = store({
    read: () => { if (failing) throw new Error('stalled'); return null; },
    write: id => { writes.push(id); },
  });
  assert.equal(await titles.load(media), null);
  assert.equal(await titles.load(media), null);
  titles.save(RatedTitle.unseen(media));
  await new Promise(resolve => setImmediate(resolve));
  assert.deepEqual([events.map(event => event.code), writes], [['ratings_storage.read_unavailable'], []]);
  failing = false;
  await titles.clear();
  await titles.load(media);
  titles.save(RatedTitle.unseen(media));
  await new Promise(resolve => setImmediate(resolve));
  assert.deepEqual(writes, ['movie:1']);
});

test('a title saved while its read is pending wins over the record that is read', async () => {
  let finish!: (entry: FlatEntry) => void;
  const { titles } = store({ read: () => new Promise<FlatEntry>(resolve => { finish = resolve; }) });
  const loading = titles.load(media);
  await new Promise(resolve => setImmediate(resolve));
  const saved = RatedTitle.unseen(media);
  titles.save(saved);
  finish({ imdb: '5.0', kp: null, expires: 0 });
  assert.equal(await loading, saved);
  assert.equal(titles.current(media), saved);
});
