import type { LampaHost } from './lampa_host';

const text = (value: unknown) => typeof value === 'string' ? value : '';

// The parts of Lampa that hold the CUB connection settings.
type CubSettingsHost = Pick<LampaHost, 'Manifest' | 'TMDB' | 'Storage' | 'Reguest'>;

// Where Lampa keeps the CUB connection settings. The CUB adapter cannot see Lampa, so the
// host reads them; see ADR 0025.
export function lampaCubConnection(host: CubSettingsHost) {
  return {
    // A missing or malformed value is no value: the adapter then reports CUB as not configured.
    domain: () => text(host.Manifest?.cub_domain),
    apiKey: () => text(host.TMDB?.key?.()),
    language: () => host.Storage.field('tmdb_lang'),
    // The built-in automatic TMDB route can leave the custom endpoint blank.
    useHost: () => {
      const endpoint = host.Storage.field('tmdb_proxy_api');
      if (endpoint != null && typeof endpoint !== 'string') return true;
      const enabled = host.Storage.field('proxy_tmdb');
      return !!endpoint?.trim() && enabled !== false && enabled !== 'false';
    },
    createRequest: () => new host.Reguest(),
  };
}
