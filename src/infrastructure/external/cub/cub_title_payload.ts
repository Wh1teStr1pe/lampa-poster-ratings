import { parseMediaKey, type MediaKey } from '../../../domain/value_objects/media_key';
import type { RatingSource } from '../../../domain/value_objects/rating_source';
import { ratingsFrom, type Ratings } from '../../../domain/value_objects/ratings';
import { parseScore } from '../../../domain/value_objects/score';

// The sources CUB supplies and the response field of each.
const cubFields = Object.freeze({ imdb: 'imdb_rating', kp: 'kp_rating' } as const) satisfies Partial<Record<RatingSource, string>>;
export const cubSources = Object.freeze(Object.keys(cubFields) as (keyof typeof cubFields)[]);

export type CubTitleDecoding = Ratings | 'malformed' | 'mismatch';

// A response for the requested title without scores, such as plain TMDB, is a lookup with no scores.
export function decodeCubTitle(raw: unknown, expected: MediaKey): CubTitleDecoding {
  if (!raw || typeof raw !== 'object' || !('id' in raw)) return 'malformed';
  if (parseMediaKey(expected.type, raw.id)?.id !== expected.id) return 'mismatch';
  const fields: Record<string, unknown> = { ...raw };
  return ratingsFrom(source => source in cubFields ? parseScore(fields[cubFields[source as keyof typeof cubFields]]) : null);
}
