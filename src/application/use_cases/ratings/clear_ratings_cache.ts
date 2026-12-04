import type { EpochReset } from '../../session/cache_epoch';
import type { RefreshReset } from '../../session/refresh_queue';
import type { TitleReset } from '../../session/title_store';

// Forgets every rated title. Rejects if the persistent cache could not be cleared.
export type ClearRatingsCache = () => Promise<void>;

export function createClearRatingsCache(epoch: EpochReset, queue: RefreshReset, titles: TitleReset): ClearRatingsCache {
  return () => {
    epoch.advance();
    queue.clear();
    return titles.clear();
  };
}
