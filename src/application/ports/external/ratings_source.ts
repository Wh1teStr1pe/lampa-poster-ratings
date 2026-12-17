import type { MediaKey } from '../../../domain/value_objects/media_key';
import type { RatingSource } from '../../../domain/value_objects/rating_source';
import type { Ratings } from '../../../domain/value_objects/ratings';
import { PortError } from '../errors/port_error';

export type RatingsSourceErrorKind = 'not_configured' | 'timeout' | 'transport' | 'mismatch' | 'malformed' | 'cancelled' | 'rate_limited';

export class RatingsSourceError extends PortError<RatingsSourceErrorKind> {
  protected readonly port = 'ratings_source';
  override readonly name = 'RatingsSourceError';
}

// A source registers one interruptible step at a time, including the last
// admission check before handing work to the host. An expired owner stops it
// synchronously. Detach the callback before completion or handoff.
export type RegisterCancellation = (stop: () => void) => () => void;

export interface RatingsSource {
  // The sources this provider can supply. Other sources always come back unknown.
  readonly provides: readonly RatingSource[];
  // A successful lookup may omit any score; an omitted score is unknown, not withdrawn.
  // A failed lookup rejects with a RatingsSourceError.
  fetch(media: MediaKey, onCancel?: RegisterCancellation): Promise<Ratings>;
}
