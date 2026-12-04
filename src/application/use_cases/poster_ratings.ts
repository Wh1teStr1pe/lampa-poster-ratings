import { cacheKey, emptyRatings, type MediaKey, type Ratings } from '../../domain/value_objects/ratings';
import type { CacheEntry, RatingsRepository } from '../ports/ratings_repository';
import type { RatingsSource } from '../ports/ratings_source';
import { createRatingsCache } from './ratings_cache';
import { shareRatingRequests } from './shared_rating_requests';

const missing: CacheEntry = { ...emptyRatings, expires: 0 };
const day = 86_400_000;

export interface PosterRatings {
  peek(media: MediaKey, direct?: Ratings, fallback?: Ratings): Ratings;
  fresh(media: MediaKey, direct: Ratings, enabled: { imdb: boolean; kp: boolean }): boolean;
  cached(media: MediaKey, direct?: Ratings): Promise<CacheEntry>;
  refresh(media: MediaKey, update: (ratings: Ratings) => void, observed?: CacheEntry): () => void;
  clear(): Promise<void>;
}

function changedCard(prior: CacheEntry | null | undefined, direct: Ratings) {
  return Boolean((direct.imdb && direct.imdb !== prior?.lastCard?.imdb) ||
    (direct.kp && direct.kp !== prior?.lastCard?.kp));
}

function withCard(prior: CacheEntry | null | undefined, direct: Ratings): Ratings {
  return {
    imdb: direct.imdb && direct.imdb !== prior?.lastCard?.imdb ? direct.imdb : prior?.imdb ?? null,
    kp: direct.kp && direct.kp !== prior?.lastCard?.kp ? direct.kp : prior?.kp ?? null,
  };
}

export function createPosterRatings(repository: RatingsRepository, source: RatingsSource, now: () => number): PosterRatings {
  const cache = createRatingsCache(repository);
  let generation = 0;
  const requests = shareRatingRequests();

  async function load(media: MediaKey, interested: () => boolean, observed?: CacheEntry) {
    const version = generation;
    const key = cacheKey(media);
    const prior = cache.peek(key) ?? observed ?? await cache.read(key);
    if (prior?.retryAfter !== undefined && prior.retryAfter > now()) return prior;
    if (!interested() || (prior && !prior.partialCard && prior.expires > now())) return prior ?? emptyRatings;

    let entry: CacheEntry;
    try {
      const scores = await source.fetch(media);
      const latest = cache.peek(key) ?? prior;
      // A host change received in flight takes precedence. The first partial card
      // only needs its missing field filled by the initial lookup.
      const fillingMissing = prior?.partialCard && prior.expires > now();
      function updated(field: keyof Ratings) {
        const hostValue = latest?.lastCard?.[field];
        if (hostValue && (fillingMissing || hostValue !== prior?.lastCard?.[field])) return latest![field];
        // An omitted score is unknown, so it never erases a value that is already known.
        return scores[field] ?? latest?.[field] ?? hostValue ?? null;
      }
      entry = {
        ...(latest?.lastCard && { lastCard: latest.lastCard }),
        imdb: updated('imdb'),
        kp: updated('kp'),
        expires: now() + (scores.imdb && scores.kp ? 7 * day : day),
      };
    } catch {
      const latest = cache.peek(key) ?? prior;
      entry = {
        ...(latest ?? missing),
        retryAfter: now() + 300_000,
      };
    }
    if (version === generation) cache.write(key, entry);
    return entry;
  }

  return {
    peek(media, direct = emptyRatings, fallback = direct) {
      const entry = cache.peek(cacheKey(media));
      return entry ? withCard(entry, direct) : fallback;
    },
    fresh(media, direct, enabled) {
      const prior = cache.peek(cacheKey(media));
      if (!prior || prior.expires <= now() || changedCard(prior, direct)) return false;
      return !prior.partialCard || ((!enabled.imdb || !!prior.imdb) && (!enabled.kp || !!prior.kp));
    },
    async cached(media, direct = emptyRatings) {
      const key = cacheKey(media);
      const version = generation;
      const stored = await cache.read(key);
      if (version !== generation) return missing;
      const prior = cache.peek(key) ?? stored;
      if (!changedCard(prior, direct)) return prior ?? missing;
      const ratings = withCard(prior, direct);
      const lastCard = {
        imdb: direct.imdb ?? prior?.lastCard?.imdb ?? null,
        kp: direct.kp ?? prior?.lastCard?.kp ?? null,
      };
      // A partial seed is immediately eligible for enrichment. Observing another
      // card must never postpone a scheduled CUB revalidation.
      const firstScores = !prior || (prior.expires === 0 && !prior.imdb && !prior.kp);
      const partialCard = (firstScores || prior?.partialCard) && !(ratings.imdb && ratings.kp);
      const entry: CacheEntry = {
        ...ratings, lastCard,
        expires: firstScores ? now() + 7 * day : prior.expires,
        ...(prior?.retryAfter !== undefined && { retryAfter: prior.retryAfter }),
        ...(partialCard && { partialCard: true }),
      };
      cache.write(key, entry);
      return entry;
    },
    refresh(media, update, observed) {
      return requests.subscribe(media, update, interested => load(media, interested, observed));
    },
    clear() {
      generation++;
      requests.clear();
      return cache.clear();
    },
  };
}
