import { engine as queries } from './infrastructure/system/query_engine';
import { dispatch } from './infrastructure/system/dispatch';
import { engine } from './infrastructure/system/machine';
import { signalChannel } from './infrastructure/system/signal_channel';
import { sessionDiagnostics } from './infrastructure/system/session_diagnostics';
import { composePosterRatings } from './application/composition/compose_poster_ratings';
import { automaticTransport } from './infrastructure/external/cub/automatic_transport';
import { nativeTransport } from './infrastructure/external/cub/cub_request';
import { fetchTransport } from './infrastructure/external/cub/fetch_transport';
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
  const diagnostics = sessionDiagnostics(consoleDiagnostics, window);
  const connection = lampaCubConnection(host);
  const transport = automaticTransport({
    direct: fetchTransport(window),
    native: nativeTransport(connection.createRequest),
    useHost: connection.useHost,
    rateLimited: () => diagnostics.measure?.('rateLimited'),
    probe: kind => diagnostics.measure?.(kind === 'source' ? 'sourceProbes' : 'routeProbes'),
    attempt: route => diagnostics.measure?.(route === 'direct' ? 'directAttempts' : 'nativeAttempts'),
    fallback: () => diagnostics.report({ code: 'ratings_source.native_fallback' }),
  });
  const service = composePosterRatings({
    lifecycle: engine, dispatch, queries, openChannel: signalChannel,
    repository: indexedDbTitleRepository(factory),
    source: cubRatings(connection, transport),
    clock: systemClock,
    scheduler: browserScheduler,
    diagnostics,
    tmdbCatalogs: lampaTmdbCatalogs,
  });
  present(host, service, document);
}, isAppReady);
