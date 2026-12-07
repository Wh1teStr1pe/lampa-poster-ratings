import type { RatedTitleState } from '../../../../domain/entities/rated_title';
import { freshUntil, retryNotBefore } from '../../../../domain/value_objects/lifetime';
import type { MediaKey } from '../../../../domain/value_objects/media_key';
import { ratingSources, type RatingSource } from '../../../../domain/value_objects/rating_source';
import { ratingsFrom, type Ratings } from '../../../../domain/value_objects/ratings';
import { parseScore } from '../../../../domain/value_objects/score';

export const databaseName = 'lampa-poster-ratings';
export const ratingsStore = 'ratings';
export const expiresIndex = 'expires';

function createVersionOne(db: IDBDatabase) {
  db.createObjectStore(ratingsStore).createIndex(expiresIndex, 'expires');
}

// Upgrade steps in order: step n moves a database from version n to n + 1.
export const upgrades: readonly ((db: IDBDatabase) => void)[] = Object.freeze([createVersionOne]);
export const databaseVersionAfterUpgrades = upgrades.length;

// Version 1 keys a record as "movie:42" or "tv:42".
export function storageKey(key: MediaKey): string {
  return key.type + ':' + key.id;
}

// The v1 field of each source. A new source needs a decision about the format, so it fails to compile here.
const v1Fields = Object.freeze({ imdb: 'imdb', kp: 'kp' } as const) satisfies Record<RatingSource, string>;

type StoredScoresV1 = { [source in keyof typeof v1Fields as (typeof v1Fields)[source]]: string | null };

interface StoredRatingV1 extends StoredScoresV1 {
  expires: number;
  retryAfter?: number;
  partialCard?: true;
  lastCard?: StoredScoresV1;
  // Optional in v1: the sources the freshness covers. Older records cover IMDb and Kinopoisk.
  sources?: string[];
}

const legacyCoverage: readonly RatingSource[] = Object.freeze(['imdb', 'kp']);

function encodeScores(ratings: Ratings): StoredScoresV1 {
  return { [v1Fields.imdb]: ratings.imdb, [v1Fields.kp]: ratings.kp };
}

function decodeScores(raw: object): Ratings {
  const fields: Record<string, unknown> = { ...raw };
  return ratingsFrom(source => parseScore(fields[v1Fields[source]]));
}

function decodeCoverage(raw: unknown): readonly RatingSource[] {
  if (!Array.isArray(raw)) return legacyCoverage;
  return ratingSources.filter(source => raw.includes(source));
}

export function encodeTitle(title: RatedTitleState): StoredRatingV1 {
  const stored: StoredRatingV1 = { ...encodeScores(title.ratings), expires: title.freshness.expiresAt };
  if (title.retry) stored.retryAfter = title.retry.notBefore;
  if (title.partialCard) stored.partialCard = true;
  if (title.lastCard) stored.lastCard = encodeScores(title.lastCard);
  if (title.coverage.join() !== legacyCoverage.join()) stored.sources = [...title.coverage];
  return stored;
}

// An undecodable record yields null and is treated as absent.
export function decodeTitle(raw: unknown, key: MediaKey): RatedTitleState | null {
  const freshness = raw && typeof raw === 'object' && 'expires' in raw && typeof raw.expires === 'number' ? freshUntil(raw.expires) : null;
  if (!raw || typeof raw !== 'object' || !freshness) return null;
  const card = 'lastCard' in raw && raw.lastCard;
  return {
    key,
    ratings: decodeScores(raw),
    freshness,
    retry: 'retryAfter' in raw && typeof raw.retryAfter === 'number' ? retryNotBefore(raw.retryAfter) : null,
    partialCard: 'partialCard' in raw && raw.partialCard === true,
    lastCard: card && typeof card === 'object' && 'imdb' in card && 'kp' in card ? decodeScores(card) : null,
    coverage: decodeCoverage('sources' in raw ? raw.sources : undefined),
  };
}
