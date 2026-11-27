import { cacheKey, emptyRatings, type MediaKey, type Ratings } from '../../domain/value_objects/ratings';
import type { CacheEntry, RatingsRepository } from '../ports/ratings_repository';
import type { RatingsSource } from '../ports/ratings_source';

const day = 86_400_000;
type Listener = (ratings: Ratings) => void;

export interface PosterRatings {
  peek(media: MediaKey): Ratings;
  cached(media: MediaKey): Promise<Ratings>;
  refresh(media: MediaKey, update: Listener): () => void;
  clear(): Promise<void>;
}

interface Job {
  media: MediaKey;
  listeners: Set<Listener>;
  running: boolean;
}

export function createPosterRatings(repository: RatingsRepository, source: RatingsSource, now: () => number): PosterRatings {
  const memory = new Map<string, CacheEntry>();
  const reads = new Map<string, Promise<CacheEntry | null>>();
  const jobs = new Map<string, Job>();
  let active = 0;
  let generation = 0;
  let mutations: Promise<void> = Promise.resolve();

  // Order writes and clears even if the storage adapter completes asynchronously.
  function mutate(action: () => Promise<void>): Promise<void> {
    mutations = mutations.then(action).catch(() => {});
    return mutations;
  }

  function remember(key: string, entry: CacheEntry) {
    memory.delete(key);
    memory.set(key, entry);
    const oldest = memory.keys().next();
    if (memory.size > 1000 && !oldest.done) memory.delete(oldest.value);
  }

  function read(key: string): Promise<CacheEntry | null> {
    const hit = memory.get(key);
    if (hit) return Promise.resolve(hit);
    const pending = reads.get(key);
    if (pending) return pending;
    const version = generation;
    const result = mutations.then(() => repository.read(key)).catch(() => null).then(entry => {
      if (version !== generation) return null;
      if (entry) remember(key, entry);
      reads.delete(key);
      return entry;
    });
    reads.set(key, result);
    return result;
  }

  async function run(key: string, job: Job) {
    const version = generation;
    try {
      const prior = await read(key);
      if (!job.listeners.size || version !== generation) return;
      let entry = prior;
      if (!entry || entry.expires <= now()) {
        try {
          const scores = await source.fetch(job.media);
          entry = { ...scores, expires: now() + (scores.imdb && scores.kp ? 7 * day : day) };
        } catch {
          entry = { ...(prior ?? emptyRatings), expires: now() + 300_000 };
        }
        if (version !== generation) return;
        remember(key, entry);
        const snapshot = entry;
        void mutate(() => repository.write(key, snapshot));
      }
      for (const update of job.listeners) update(entry);
    } finally {
      if (jobs.get(key) === job) jobs.delete(key);
      active--;
      pump();
    }
  }

  function pump() {
    for (const [key, job] of jobs) {
      if (active >= 2) break;
      if (job.running) continue;
      job.running = true;
      active++;
      void run(key, job);
    }
  }

  return {
    peek(media) { return memory.get(cacheKey(media)) ?? emptyRatings; },
    async cached(media) {
      return await read(cacheKey(media)) ?? emptyRatings;
    },
    refresh(media, update) {
      const key = cacheKey(media);
      const job = jobs.get(key) ?? { media, listeners: new Set<Listener>(), running: false };
      job.listeners.add(update);
      jobs.set(key, job);
      pump();
      return () => {
        job.listeners.delete(update);
        if (!job.running && !job.listeners.size && jobs.get(key) === job) jobs.delete(key);
      };
    },
    clear() {
      generation++;
      for (const job of jobs.values()) job.listeners.clear();
      jobs.clear();
      reads.clear();
      memory.clear();
      return mutate(() => repository.clear());
    },
  };
}
