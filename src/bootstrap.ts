import { createPosterRatingsService } from './application/facade/poster_ratings_service';
import { createCacheEpoch } from './application/session/cache_epoch';
import { createRefreshQueue } from './application/session/refresh_queue';
import { createTitleStore } from './application/session/title_store';
import { createClearRatingsCache } from './application/use_cases/clear_ratings_cache';
import { createObserveCard } from './application/use_cases/observe_card';
import { createRefreshTitleRatings } from './application/use_cases/refresh_title_ratings';
import { createShowPosterRatings } from './application/use_cases/show_poster_ratings';
import { createTrackPosterRatings } from './application/use_cases/track_poster_ratings';
import { defaultRatingsPolicy } from './domain/value_objects/ratings_policy';
import { cubRatings, type CubRequest } from './infrastructure/cub/ratings_source';
import { indexedDbTitleRepository } from './infrastructure/repositories/indexeddb/indexeddb_title_repository';
import { browserScheduler } from './infrastructure/system/browser_scheduler';
import { consoleDiagnostics } from './infrastructure/system/console_diagnostics';
import { systemClock } from './infrastructure/system/system_clock';
import { present } from './presentation/lampa/controllers/poster_controller';
import { isLampaEvent } from './presentation/lampa/host/host_event';
import type { LampaHost } from './presentation/lampa/host/lampa_host';

interface Host extends LampaHost {
  Manifest?: { cub_domain?: string };
  TMDB?: { key?(): string };
  Reguest: new () => CubRequest;
}

declare global {
  interface Window {
    Lampa?: Host;
    appready?: boolean;
    lampaPosterRatingsLoaded?: boolean;
  }
}

// The composition root: the only place that knows every concrete implementation.
function bootstrap(host: Host) {
  if (window.lampaPosterRatingsLoaded) return;
  window.lampaPosterRatingsLoaded = true;
  let factory: IDBFactory | undefined;
  try { factory = window.indexedDB; } catch { /* Browser storage can be disabled. */ }

  const source = cubRatings(
    () => host.Manifest?.cub_domain ?? '',
    () => host.TMDB?.key?.() ?? '',
    () => host.Storage.field('tmdb_lang'),
    () => new host.Reguest(),
  );
  const policy = defaultRatingsPolicy;
  const epoch = createCacheEpoch();
  const store = createTitleStore(indexedDbTitleRepository(factory), epoch, consoleDiagnostics);
  const queue = createRefreshQueue(epoch);
  const observe = createObserveCard(store, epoch, systemClock, policy);
  const refresh = createRefreshTitleRatings({
    store, queue, source, epoch, clock: systemClock, policy, diagnostics: consoleDiagnostics,
  });
  const track = createTrackPosterRatings({
    store, epoch, clock: systemClock, scheduler: browserScheduler,
    show: createShowPosterRatings(store), observe, refresh,
  });
  present(host, createPosterRatingsService(track, createClearRatingsCache(epoch, queue, store)));
}

const host = window.Lampa;
if (host) {
  if (window.appready) bootstrap(host);
  else host.Listener.follow('app', event => {
    if (isLampaEvent(event) && event.type === 'ready') bootstrap(host);
  });
}
