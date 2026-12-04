import type { RatedTitleState } from '../../../../domain/entities/rated_title';
import type { MediaKey } from '../../../../domain/value_objects/media_key';
import { ratingsFrom, type Ratings } from '../../../../domain/value_objects/ratings';
import { parseScore } from '../../../../domain/value_objects/score';

export const databaseName = 'lampa-poster-ratings';
export const databaseVersion = 1;
export const ratingsStore = 'ratings';

export function createVersionOne(db: IDBDatabase) {
  db.createObjectStore(ratingsStore).createIndex('expires', 'expires');
}

// Version 1 keys a record as "movie:42" or "tv:42".
export function storageKey(key: MediaKey): string {
  return key.type + ':' + key.id;
}

interface StoredScoresV1 {
  imdb: string | null;
  kp: string | null;
}

interface StoredRatingV1 extends StoredScoresV1 {
  expires: number;
  retryAfter?: number;
  partialCard?: true;
  lastCard?: StoredScoresV1;
}

function finite(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

function decodeScores(raw: object): Ratings {
  const fields: Record<string, unknown> = { ...raw };
  return ratingsFrom(source => parseScore(fields[source]));
}

export function encodeTitle(title: RatedTitleState): StoredRatingV1 {
  const stored: StoredRatingV1 = { imdb: title.ratings.imdb, kp: title.ratings.kp, expires: title.freshness.expiresAt };
  if (title.retry) stored.retryAfter = title.retry.notBefore;
  if (title.partialCard) stored.partialCard = true;
  if (title.lastCard) stored.lastCard = { imdb: title.lastCard.imdb, kp: title.lastCard.kp };
  return stored;
}

// An undecodable record yields null and is treated as absent.
export function decodeTitle(raw: unknown, key: MediaKey): RatedTitleState | null {
  if (!raw || typeof raw !== 'object' || !('expires' in raw) || !finite(raw.expires)) return null;
  const card = 'lastCard' in raw && raw.lastCard;
  return {
    key,
    ratings: decodeScores(raw),
    freshness: { expiresAt: raw.expires },
    retry: 'retryAfter' in raw && finite(raw.retryAfter) ? { notBefore: raw.retryAfter } : null,
    partialCard: 'partialCard' in raw && raw.partialCard === true,
    lastCard: card && typeof card === 'object' && 'imdb' in card && 'kp' in card ? decodeScores(card) : null,
  };
}
