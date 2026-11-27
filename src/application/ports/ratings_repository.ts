import type { Ratings } from '../../domain/value_objects/ratings';

export interface CacheEntry extends Ratings {
  readonly expires: number;
}

export interface RatingsRepository {
  read(key: string): Promise<CacheEntry | null>;
  write(key: string, entry: CacheEntry): Promise<void>;
  clear(): Promise<void>;
}
