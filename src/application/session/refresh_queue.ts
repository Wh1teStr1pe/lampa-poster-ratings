import { mediaKeyId, type MediaKey } from '../../domain/value_objects/media_key';
import type { Ratings } from '../../domain/value_objects/ratings';
import type { Cancel } from '../ports/scheduler';
import type { CacheEpoch } from './cache_epoch';

export const concurrentLookups = 2;

export type RatingsListener = (ratings: Ratings) => void;
// Runs one lookup. `interested` reports whether any view still waits for it.
export type LookupJob = (interested: () => boolean) => Promise<Ratings>;

// A view can throw or reject after it is detached. Other views still receive the result.
export async function deliver<T>(listener: (value: T) => unknown, value: T) {
  try {
    await listener(value);
  } catch {
    // The failing view is gone; nothing else depends on it.
  }
}

interface Job {
  readonly run: LookupJob;
  readonly listeners: Set<RatingsListener>;
  running: boolean;
}

// Deduplicates lookups by title, runs a bounded number at once and delivers each
// result to every view that still waits for it.
export interface RefreshQueue {
  subscribe(media: MediaKey, listener: RatingsListener, run: LookupJob): Cancel;
  clear(): void;
}

export function createRefreshQueue(epoch: CacheEpoch): RefreshQueue {
  const jobs = new Map<string, Job>();
  let active = 0;

  async function execute(id: string, job: Job) {
    const ticket = epoch.ticket();
    let ratings: Ratings | undefined;
    try {
      ratings = await job.run(() => job.listeners.size > 0);
    } catch {
      // A lookup job reports its own failures; its views keep what they show.
    } finally {
      if (jobs.get(id) === job) jobs.delete(id);
      if (ratings) {
        for (const listener of job.listeners) {
          if (!ticket.valid()) break;
          void deliver(listener, ratings);
        }
      }
      job.listeners.clear();
      active--;
      pump();
    }
  }

  function pump() {
    for (const [id, job] of jobs) {
      if (active >= concurrentLookups) break;
      if (job.running) continue;
      job.running = true;
      active++;
      void execute(id, job);
    }
  }

  return {
    subscribe(media, listener, run) {
      const id = mediaKeyId(media);
      const job = jobs.get(id) ?? { run, listeners: new Set<RatingsListener>(), running: false };
      // A separate wrapper lets the same callback hold two independent registrations.
      const registration: RatingsListener = ratings => listener(ratings);
      job.listeners.add(registration);
      jobs.set(id, job);
      pump();
      return () => {
        job.listeners.delete(registration);
        if (!job.running && !job.listeners.size && jobs.get(id) === job) jobs.delete(id);
      };
    },
    clear() {
      for (const job of jobs.values()) job.listeners.clear();
      jobs.clear();
    },
  };
}
