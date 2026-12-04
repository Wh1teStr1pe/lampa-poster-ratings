declare const validMediaKey: unique symbol;
declare const mediaKeyIdentity: unique symbol;

export type MediaType = 'movie' | 'tv';

// A TMDB title. Film 42 and series 42 are different titles. Only parseMediaKey creates one.
export type MediaKey = { readonly type: MediaType; readonly id: string } & { readonly [validMediaKey]: true };

// The identity of a title in maps and queues. Storage formats define their own keys.
export type MediaKeyId = string & { readonly [mediaKeyIdentity]: true };

export function parseMediaKey(type: MediaType, raw: unknown): MediaKey | null {
  if (typeof raw !== 'string' && typeof raw !== 'number') return null;
  const id = String(raw);
  return /^[1-9]\d*$/.test(id) ? Object.freeze({ type, id }) as MediaKey : null;
}

export function mediaKeyId(key: MediaKey): MediaKeyId {
  return key.type + ':' + key.id as MediaKeyId;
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
