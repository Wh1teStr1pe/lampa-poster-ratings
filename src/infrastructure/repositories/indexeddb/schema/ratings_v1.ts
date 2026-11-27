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
  retryAfter?: number;
  partialCard?: true;
  lastCard?: { imdb: string | null; kp: string | null };
}

export function encodeEntry(entry: CacheEntry): StoredRatingV1 {
  const stored: StoredRatingV1 = { imdb: entry.imdb, kp: entry.kp, expires: entry.expires };
  if (entry.retryAfter !== undefined) stored.retryAfter = entry.retryAfter;
  if (entry.partialCard) stored.partialCard = true;
  if (entry.lastCard) stored.lastCard = { imdb: entry.lastCard.imdb, kp: entry.lastCard.kp };
  return stored;
}

export function decodeEntry(raw: unknown): CacheEntry | null {
  if (!raw || typeof raw !== 'object' || !('expires' in raw) ||
      typeof raw.expires !== 'number' || !Number.isFinite(raw.expires)) return null;
  const card = 'lastCard' in raw && raw.lastCard;
  const lastCard = card && typeof card === 'object' && 'imdb' in card && 'kp' in card
    ? { imdb: score(card.imdb), kp: score(card.kp) } : undefined;
  return {
    ...('retryAfter' in raw && typeof raw.retryAfter === 'number' && Number.isFinite(raw.retryAfter) && { retryAfter: raw.retryAfter }),
    ...('partialCard' in raw && raw.partialCard === true && { partialCard: true as const }),
    ...(lastCard && { lastCard }),
    expires: raw.expires,
    imdb: score('imdb' in raw && raw.imdb),
    kp: score('kp' in raw && raw.kp),
  };
}
