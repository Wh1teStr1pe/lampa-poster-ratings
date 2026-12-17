import type { LampaHost } from '../host/lampa_host';
import { isDefaultName, translateSetting } from './settings_translations';

const stable = 'https://wh1testr1pe.github.io/lampa-poster-ratings/poster-ratings.js';

// Lampa stores a single string for each extension. Only migrate the default Stable label.
export function localizeExtension(host: Pick<LampaHost, 'Plugins' | 'Storage'>) {
  try {
    const registry = host.Plugins;
    if (!registry) return;
    const entries = registry.get();
    if (!Array.isArray(entries)) return;
    const entry: unknown = entries.find((item: unknown) =>
      !!item && typeof item === 'object' && 'url' in item && item.url === stable);
    if (!entry || typeof entry !== 'object' || !('name' in entry) || ('status' in entry && entry.status !== 1)) return;
    const previous = entry.name;
    const name = translateSetting('Ratings', host.Storage.field('language'));
    if (previous === name || !isDefaultName(previous)) return;
    entry.name = name;
    try { registry.save(); }
    catch { entry.name = previous; }
  } catch { /* Optional or read-only host registry. The settings remain available. */ }
}
