import { composePosterRatings } from './application/composition/compose_poster_ratings';
import { cubRatings } from './infrastructure/external/cub/ratings_source';
import { indexedDbTitleRepository } from './infrastructure/repositories/indexeddb/indexeddb_title_repository';
import { browserScheduler } from './infrastructure/system/browser_scheduler';
import { consoleDiagnostics } from './infrastructure/system/console_diagnostics';
import { systemClock } from './infrastructure/system/system_clock';
import { present } from './presentation/lampa/controllers/poster_controller';
import { isAppReady } from './presentation/lampa/host/host_event';
import { lampaTmdbCatalogs } from './presentation/lampa/host/lampa_catalogs';
import { lampaCubConnection } from './presentation/lampa/host/lampa_cub_connection';
import { whenLampaReady } from './presentation/lampa/host/lampa_ready';

// The composition root: the only module that knows every concrete implementation.
whenLampaReady(host => {
  let factory: IDBFactory | undefined;
  try { factory = window.indexedDB; } catch { /* Browser storage can be disabled. */ }
  const service = composePosterRatings({
    repository: indexedDbTitleRepository(factory),
    source: cubRatings(lampaCubConnection(host)),
    clock: systemClock,
    scheduler: browserScheduler,
    diagnostics: consoleDiagnostics,
    tmdbCatalogs: lampaTmdbCatalogs,
  });
  present(host, service, document);
}, isAppReady);
