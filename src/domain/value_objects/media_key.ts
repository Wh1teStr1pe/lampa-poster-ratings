export type MediaType = 'movie' | 'tv';

// A TMDB title. Film 42 and series 42 are different titles.
export interface MediaKey {
  readonly type: MediaType;
  readonly id: string;
}

export function parseMediaKey(type: MediaType, raw: unknown): MediaKey | null {
  if (typeof raw !== 'string' && typeof raw !== 'number') return null;
  const id = String(raw);
  return /^[1-9]\d*$/.test(id) ? { type, id } : null;
}

// A stable identity for maps and queues. Storage formats define their own keys.
export function mediaKeyId(key: MediaKey): string {
  return key.type + ':' + key.id;
}

// What a catalog card says about the title it shows.
export interface CatalogIdentity {
  readonly type: MediaType;
  // An explicit TMDB ID, which any catalog may supply.
  readonly tmdbId: unknown;
  // The catalog's own ID for the title.
  readonly catalogId: unknown;
  // The catalog that produced the card, if the card names one.
  readonly catalog: unknown;
}

// An explicit TMDB ID always identifies the title. A catalog's own ID does so only when
// the catalog is unlabelled or known to use TMDB IDs.
export function mediaKeyFromCatalog(identity: CatalogIdentity, tmdbCatalogs: readonly string[]): MediaKey | null {
  const usesTmdbIds = !identity.catalog || (typeof identity.catalog === 'string' && tmdbCatalogs.includes(identity.catalog));
  const explicit = identity.tmdbId === null || identity.tmdbId === undefined ? null : identity.tmdbId;
  return parseMediaKey(identity.type, explicit ?? (usesTmdbIds ? identity.catalogId : null));
}
