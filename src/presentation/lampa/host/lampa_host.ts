// The parts of the Lampa global that the plugin uses.
export interface LampaHost {
  Listener: { follow(event: string, callback: (event: unknown) => void): void };
  Noty?: { show(message: string): void };
  Storage: { field(key: string): unknown };
  SettingsApi: {
    addComponent(options: { component: string; name: string; icon: string }): void;
    addParam(options: {
      component: string;
      param: { name: string; type: 'trigger' | 'button'; default?: boolean };
      field: { name: string };
      onChange: () => void;
    }): void;
  };
  Manifest?: { cub_domain?: string };
  TMDB?: { key?(): string };
  Reguest: new () => LampaRequest;
}

// Lampa's request object, which routes through the native Android bridge.
export interface LampaRequest {
  native(url: string, success: (data: unknown) => void, failure: () => void, body: null, options: {dataType: 'json'}): void;
  timeout?(ms: number): void;
  clear?(): void;
}

declare global {
  interface Window {
    Lampa?: LampaHost;
    appready?: boolean;
    lampaPosterRatingsLoaded?: boolean;
  }
}

// Catalogs whose own IDs are TMDB IDs: CUB serves TMDB data.
export const lampaTmdbCatalogs: readonly string[] = ['cub', 'tmdb'];

// Where Lampa keeps the CUB connection settings.
export function lampaCubConnection(host: LampaHost) {
  return {
    domain: () => host.Manifest?.cub_domain ?? '',
    apiKey: () => host.TMDB?.key?.() ?? '',
    language: () => host.Storage.field('tmdb_lang'),
    createRequest: () => new host.Reguest(),
  };
}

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
