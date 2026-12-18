import type { LampaHost } from '../host/lampa_host';
import { isPreviousName } from './settings_translations';

export const brand = 'Ratemify';
const preview = brand + ' Preview';
const site = 'https://wh1testr1pe.github.io/ratemify/';

export function channelName(url: unknown) {
  if (url === site + 'ratemify.js') return brand;
  if (url === site + 'preview/ratemify.js') return preview;
  return undefined;
}

function isDefaultName(value: unknown) {
  return value === undefined || value === '' || value === brand || value === preview || isPreviousName(value);
}

// A manual installation can have just a URL and status. Never change the URL or a custom label.
export function nameExtension(host: Pick<LampaHost, 'Plugins'>) {
  try {
    const registry = host.Plugins;
    if (!registry) return;
    const entries = registry.get();
    if (!Array.isArray(entries)) return;
    for (const entry of entries as unknown[]) {
      if (!entry || typeof entry !== 'object' || !('url' in entry)) continue;
      if ('status' in entry && entry.status !== 1) continue;
      const name = channelName(entry.url);
      if (!name) continue;
      const installed: { url: unknown; name?: unknown } = entry;
      const named = 'name' in installed;
      const previous = installed.name;
      if (previous === name || !isDefaultName(previous)) continue;
      installed.name = name;
      try { registry.save(); }
      catch {
        if (named) installed.name = previous;
        else delete installed.name;
      }
      return;
    }
  } catch { /* Optional or read-only host registry. The settings remain available. */ }
}
