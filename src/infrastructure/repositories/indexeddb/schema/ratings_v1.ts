import type { CacheEntry } from '../../../../application/ports/ratings_repository';
import { score } from '../../../../domain/value_objects/ratings';

export const databaseName = 'lampa-poster-ratings';
export const databaseVersion = 1;
export const ratingsStore = 'ratings';

export function createVersionOne(db: IDBDatabase) {
  db.createObjectStore(ratingsStore).createIndex('expires', 'expires');
}

interface StoredRatingV1 {
  imdb: string | null;
  kp: string | null;
  expires: number;
}

export function encodeEntry(entry: CacheEntry): StoredRatingV1 {
  return { imdb: entry.imdb, kp: entry.kp, expires: entry.expires };
}

export function decodeEntry(raw: unknown): CacheEntry | null {
  if (!raw || typeof raw !== 'object' || !('expires' in raw) ||
      typeof raw.expires !== 'number' || !Number.isFinite(raw.expires)) return null;
  return {
    expires: raw.expires,
    imdb: score('imdb' in raw && raw.imdb),
    kp: score('kp' in raw && raw.kp),
  };
}
