import { parseMediaKey, type MediaKey, type MediaType } from '../value_objects/media_key';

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

// CUB serves TMDB data, so its IDs and those of unlabelled cards are TMDB IDs.
const tmdbCatalogs: readonly unknown[] = ['cub', 'tmdb'];

export function resolveMediaKey(identity: CatalogIdentity): MediaKey | null {
  const usesTmdbIds = !identity.catalog || tmdbCatalogs.includes(identity.catalog);
  const explicit = identity.tmdbId === null || identity.tmdbId === undefined ? null : identity.tmdbId;
  return parseMediaKey(identity.type, explicit ?? (usesTmdbIds ? identity.catalogId : null));
}
