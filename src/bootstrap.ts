import { createPosterRatings } from './application/use_cases/poster_ratings';
import { cubRatings, type CubRequest } from './infrastructure/cub/ratings_source';
import { indexedDbRatings } from './infrastructure/repositories/indexeddb_ratings';
import { present } from './presentation/lampa/posters';
import type { LampaUi } from './presentation/lampa/settings';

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
  const source = cubRatings(() => host.Manifest?.cub_domain ?? '', () => host.TMDB?.key?.() ?? '', () => new host.Reguest());
  let factory: IDBFactory | undefined;
  try { factory = window.indexedDB; } catch { /* Browser storage can be disabled. */ }
  present(host, createPosterRatings(indexedDbRatings(factory), source, Date.now));
}

const host = window.Lampa;
if (host) {
  if (window.appready) bootstrap(host);
  else host.Listener.follow('app', ({ type }) => { if (type === 'ready') bootstrap(host); });
}
