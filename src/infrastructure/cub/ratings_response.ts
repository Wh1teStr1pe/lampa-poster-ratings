import { mediaKey, score, type MediaKey, type Ratings } from '../../domain/value_objects/ratings';

// A matching response with no scores is a successful negative lookup.
export function parseRatingsResponse(raw: unknown, expected: MediaKey): Ratings | null {
  if (!raw || typeof raw !== 'object' || !('id' in raw)) return null;
  if (mediaKey(expected.type, raw.id)?.id !== expected.id) return null;
  return {
    imdb: score('imdb_rating' in raw && raw.imdb_rating),
    kp: score('kp_rating' in raw && raw.kp_rating),
  };
}
