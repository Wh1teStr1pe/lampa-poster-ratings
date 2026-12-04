import type { RatedTitle } from '../../domain/entities/rated_title';
import type { MediaKey } from '../../domain/value_objects/media_key';

export type RatingsStorageErrorKind = 'unavailable' | 'timeout' | 'aborted';

export class RatingsStorageError extends Error {
  constructor(readonly kind: RatingsStorageErrorKind, readonly reason?: unknown) {
    super('Ratings storage failed: ' + kind);
    this.name = 'RatingsStorageError';
  }

  code(): string {
    return 'ratings_storage.' + this.kind;
  }
}

export type TitleReadResult =
  | { readonly status: 'found'; readonly title: RatedTitle }
  // No record, or a record that cannot be decoded.
  | { readonly status: 'absent' }
  // The storage failed. The stored record, if any, must not be overwritten blindly.
  | { readonly status: 'unavailable' };

export interface RatedTitleRepository {
  // Never rejects: a storage failure yields 'unavailable'.
  find(key: MediaKey): Promise<TitleReadResult>;
  // Resolves after commit and rejects with a RatingsStorageError. The application orders writes and resets.
  save(title: RatedTitle): Promise<void>;
  clear(): Promise<void>;
}
