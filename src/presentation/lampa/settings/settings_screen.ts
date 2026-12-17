import { localizeExtension } from './extension_name';
import type { DisplayPreferences } from '../../../application/contracts/poster_ratings';
import type { LampaHost } from '../host/lampa_host';
import { displayOrder, displayedSources, perDisplayedSource } from '../sources/displayed_sources';
import { translateSetting, type SettingsMessage } from './settings_translations';

const component = 'poster_ratings';

// Registers the plugin's settings and returns a reader for the current preferences.
export function registerSettings(host: Pick<LampaHost, 'SettingsApi' | 'Storage' | 'Noty' | 'Plugins'>, change: () => void, clear: () => Promise<void>): () => DisplayPreferences {
  // Lampa reads the names again when it builds the menu. Keep the saved keys stable.
  localizeExtension(host);
  const label = (message: SettingsMessage) => translateSetting(message, host.Storage.field('language'));
  host.SettingsApi.addComponent({
    component, get name() { return label('Ratings'); },
    icon: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="m12 2 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z"/></svg>',
  });
  const toggles: readonly (readonly [string, SettingsMessage])[] = [
    ...displayOrder.map(source => [source, displayedSources[source].setting] as const),
    ['enrich', 'Update ratings via CUB'],
  ];
  for (const [key, name] of toggles) {
    host.SettingsApi.addParam({
      component, param: { name: component + '_' + key, type: 'trigger', default: true },
      field: { get name() { return label(name); } }, onChange: () => setTimeout(change, 0),
    });
  }
  host.SettingsApi.addParam({
    component, param: { name: component + '_clear', type: 'button' },
    field: { get name() { return label('Clear cached ratings'); } },
    onChange: () => {
      void clear().catch(() => {
        const message = label('Could not clear cached ratings.');
        if (host.Noty) host.Noty.show(message);
        else console.warn(message);
      });
    },
  });
  const enabled = (key: string) => {
    const value = host.Storage.field(component + '_' + key);
    return value !== false && value !== 'false';
  };
  return (): DisplayPreferences => ({ ...perDisplayedSource(source => enabled(source)), enrich: enabled('enrich') });
}
