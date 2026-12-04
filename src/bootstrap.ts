import { createDisplayPosterRatings } from './application/use_cases/create_display_poster_ratings';
import { createPosterRatings } from './application/use_cases/poster_ratings';
import { cubRatings, type CubRequest } from './infrastructure/cub/ratings_source';
import { indexedDbRatings } from './infrastructure/repositories/indexeddb/indexeddb_ratings';
import { present, type LampaUi } from './presentation/lampa/posters';
import { isLampaEvent } from './presentation/lampa/host_event';

interface Host extends LampaUi {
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

function bootstrap(host: Host) {
  if (window.lampaPosterRatingsLoaded) return;
  window.lampaPosterRatingsLoaded = true;
  const source = cubRatings(
    () => host.Manifest?.cub_domain ?? '',
    () => host.TMDB?.key?.() ?? '',
    () => host.Storage.field('tmdb_lang'),
    () => new host.Reguest(),
  );
  let factory: IDBFactory | undefined;
  try { factory = window.indexedDB; } catch { /* Browser storage can be disabled. */ }
  const lookup = createPosterRatings(indexedDbRatings(factory), source, Date.now);
  present(host, createDisplayPosterRatings(lookup));
}

const host = window.Lampa;
if (host) {
  if (window.appready) bootstrap(host);
  else host.Listener.follow('app', event => {
    if (isLampaEvent(event) && event.type === 'ready') bootstrap(host);
  });
}
