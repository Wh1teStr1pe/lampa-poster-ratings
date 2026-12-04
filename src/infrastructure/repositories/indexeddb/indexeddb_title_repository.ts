import type { RatedTitleRepository } from '../../../application/ports/repositories/title_repository';
import { RatedTitle } from '../../../domain/entities/rated_title';
import { indexedDbConnection } from './indexeddb_connection';
import { decodeTitle, encodeTitle, storageKey } from './schema/ratings_v1';
import { evictExcess } from './stored_titles_limit';

export function indexedDbTitleRepository(factory: IDBFactory | undefined): RatedTitleRepository {
  const { transact } = indexedDbConnection(factory);
  return {
    async find(key) {
      let raw: unknown;
      try { raw = await transact('readonly', store => store.get(storageKey(key))); }
      catch { return { status: 'unavailable' }; }
      const state = decodeTitle(raw, key);
      return state ? { status: 'found', title: RatedTitle.restore(state) } : { status: 'absent' };
    },
    async save(title) {
      // Encode now: the title may change while the database opens.
      const key = storageKey(title.key);
      const record = encodeTitle(title.snapshot());
      await transact('readwrite', store => {
        const put = store.put(record, key);
        evictExcess(store, key);
        return put;
      });
    },
    async clear() { await transact('readwrite', store => store.clear()); },
  };
}
