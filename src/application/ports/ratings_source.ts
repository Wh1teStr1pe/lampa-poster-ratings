import type { MediaKey } from '../../domain/value_objects/media_key';
import type { Ratings } from '../../domain/value_objects/ratings';

export type RatingsSourceErrorKind = 'not_configured' | 'timeout' | 'transport' | 'mismatch' | 'malformed';

export class RatingsSourceError extends Error {
  constructor(readonly kind: RatingsSourceErrorKind, readonly reason?: unknown) {
    super('Ratings lookup failed: ' + kind);
    this.name = 'RatingsSourceError';
  }

  code(): string {
    return 'ratings_source.' + this.kind;
  }
}

export interface RatingsSource {
  // A successful lookup may omit either score; an omitted score is unknown, not withdrawn.
  // A failed lookup rejects with a RatingsSourceError.
  fetch(media: MediaKey): Promise<Ratings>;
}
