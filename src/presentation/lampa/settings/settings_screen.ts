import type { DisplayPreferences } from '../../../application/contracts/poster_ratings';
import type { LampaHost } from '../host/lampa_host';

const component = 'poster_ratings';

// Registers the plugin's settings and returns a reader for the current preferences.
export function registerSettings(host: Pick<LampaHost, 'SettingsApi' | 'Storage' | 'Noty'>, change: () => void, clear: () => Promise<void>): () => DisplayPreferences {
  host.SettingsApi.addComponent({
    component, name: 'Poster ratings',
    icon: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="m12 2 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z"/></svg>',
  });
  for (const [key, name] of [
    ['imdb', 'Show IMDb'], ['kp', 'Show Kinopoisk'], ['enrich', 'Fetch and refresh ratings through CUB'],
  ] as const) {
    host.SettingsApi.addParam({
      component, param: { name: component + '_' + key, type: 'trigger', default: true },
      field: { name }, onChange: () => setTimeout(change, 0),
    });
  }
  host.SettingsApi.addParam({
    component, param: { name: component + '_clear', type: 'button' },
    field: { name: 'Clear cached ratings' },
    onChange: () => {
      void clear().catch(() => {
        const message = 'Could not clear cached ratings.';
        if (host.Noty) host.Noty.show(message);
        else console.warn(message);
      });
    },
  });
  const enabled = (key: keyof DisplayPreferences) => {
    const value = host.Storage.field(component + '_' + key);
    return value !== false && value !== 'false';
  };
  return () => ({ imdb: enabled('imdb'), kp: enabled('kp'), enrich: enabled('enrich') });
}
