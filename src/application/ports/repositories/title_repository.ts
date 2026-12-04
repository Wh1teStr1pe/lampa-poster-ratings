import type { RatedTitle } from '../../../domain/entities/rated_title';
import type { MediaKey } from '../../../domain/value_objects/media_key';
import { PortError } from '../errors/port_error';

export type RatingsStorageErrorKind = 'unavailable' | 'timeout' | 'aborted';

export class RatingsStorageError extends PortError<RatingsStorageErrorKind> {
  protected readonly port = 'ratings_storage';
  override readonly name = 'RatingsStorageError';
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
  // Resolve after commit. Any failure rejects with a RatingsStorageError.
  save(title: RatedTitle): Promise<void>;
  clear(): Promise<void>;
}
