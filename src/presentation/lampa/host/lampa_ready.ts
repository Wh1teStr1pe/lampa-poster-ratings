import type { LampaHost } from './lampa_host';

// Starts the plugin once Lampa is ready, at most once per page.
export function whenLampaReady(start: (host: LampaHost) => void, isReady: (event: unknown) => boolean) {
  const host = window.Lampa;
  if (!host) return;
  const once = () => {
    if (window.lampaPosterRatingsLoaded) return;
    window.lampaPosterRatingsLoaded = true;
    start(host);
  };
  if (window.appready) once();
  else host.Listener.follow('app', event => { if (isReady(event)) once(); });
}
