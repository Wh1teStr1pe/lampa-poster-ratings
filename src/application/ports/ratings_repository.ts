import type { Ratings } from '../../domain/value_objects/ratings';

export interface CacheEntry extends Ratings {
  readonly expires: number;
}

export interface RatingsRepository {
  // A missing or undecodable record yields null. A storage failure rejects.
  read(key: string): Promise<CacheEntry | null>;
  // Mutations resolve after commit. The application orders writes and resets.
  write(key: string, entry: CacheEntry): Promise<void>;
  clear(): Promise<void>;
}
