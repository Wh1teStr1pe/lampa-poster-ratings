import type { LampaHost } from './lampa_host';

// Where Lampa keeps the CUB connection settings. The CUB adapter cannot see Lampa, so the
// host reads them; see ADR 0025.
export function lampaCubConnection(host: LampaHost) {
  return {
    domain: () => host.Manifest?.cub_domain ?? '',
    apiKey: () => host.TMDB?.key?.() ?? '',
    language: () => host.Storage.field('tmdb_lang'),
    createRequest: () => new host.Reguest(),
  };
}
