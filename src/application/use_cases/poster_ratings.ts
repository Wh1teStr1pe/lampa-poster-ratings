import { cacheKey, emptyRatings, type MediaKey, type Ratings } from '../../domain/value_objects/ratings';
import type { CacheEntry, RatingsRepository } from '../ports/ratings_repository';
import type { RatingsSource } from '../ports/ratings_source';
import { createRatingsCache } from './ratings_cache';
import { shareRatingRequests } from './shared_rating_requests';

const day = 86_400_000;

export interface PosterRatings {
  peek(media: MediaKey): Ratings;
  cached(media: MediaKey): Promise<Ratings>;
  refresh(media: MediaKey, update: (ratings: Ratings) => void): () => void;
  clear(): Promise<void>;
}

export function createPosterRatings(repository: RatingsRepository, source: RatingsSource, now: () => number): PosterRatings {
  const cache = createRatingsCache(repository);
  let generation = 0;
  const requests = shareRatingRequests(async (media, interested) => {
    const version = generation;
    const key = cacheKey(media);
    const prior = await cache.read(key);
    if (!interested() || (prior && prior.expires > now())) return prior ?? emptyRatings;

    let entry: CacheEntry;
    try {
      const scores = await source.fetch(media);
      entry = { ...scores, expires: now() + (scores.imdb && scores.kp ? 7 * day : day) };
    } catch {
      entry = { ...(prior ?? emptyRatings), expires: now() + 300_000 };
    }
    if (version === generation) cache.write(key, entry);
    return entry;
  });

  return {
    peek(media) { return cache.peek(cacheKey(media)) ?? emptyRatings; },
    async cached(media) { return await cache.read(cacheKey(media)) ?? emptyRatings; },
    refresh: requests.subscribe,
    clear() {
      generation++;
      requests.clear();
      return cache.clear();
    },
  };
}
