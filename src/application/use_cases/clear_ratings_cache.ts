import type { CacheEpoch } from '../session/cache_epoch';
import type { RefreshQueue } from '../session/refresh_queue';
import type { TitleStore } from '../session/title_store';

// Forgets every rated title. Rejects if the persistent cache could not be cleared.
export type ClearRatingsCache = () => Promise<void>;

export function createClearRatingsCache(epoch: CacheEpoch, queue: RefreshQueue, store: TitleStore): ClearRatingsCache {
  return () => {
    epoch.advance();
    queue.clear();
    return store.clear();
  };
}
