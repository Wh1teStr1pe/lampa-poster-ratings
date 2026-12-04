import { mediaKeyId, type MediaKey, type MediaKeyId } from '../../domain/value_objects/media_key';
import type { Cancel } from '../ports/system/cancel';
import type { Diagnostics } from '../ports/system/diagnostics';
import type { EpochTickets } from './cache_epoch';
import { deliver } from './listener_delivery';

export const concurrentLookups = 2;

export type Listener<T> = (value: T) => unknown;
// Runs one lookup. `interested` reports whether any view still waits for it.
export type LookupJob<T> = (interested: () => boolean) => Promise<T>;

interface Job<T> {
  readonly run: LookupJob<T>;
  readonly listeners: Set<Listener<T>>;
  running: boolean;
}

// Deduplicates lookups by title, runs a bounded number at once and delivers each
// result to every view that still waits for it. A title's lookup is the job of its
// first subscriber; later subscribers of the same title share it.
export interface RefreshSubscriptions<T> {
  subscribe(media: MediaKey, listener: Listener<T>, run: LookupJob<T>): Cancel;
}

// Only a cache reset drops every queued lookup and listener.
export interface RefreshReset {
  clear(): void;
}

export type RefreshQueue<T> = RefreshSubscriptions<T> & RefreshReset;

export function createRefreshQueue<T>(epoch: EpochTickets, diagnostics: Diagnostics): RefreshQueue<T> {
  const jobs = new Map<MediaKeyId, Job<T>>();
  let active = 0;

  async function execute(id: MediaKeyId, job: Job<T>) {
    const ticket = epoch.ticket();
    let delivered = false;
    let value: T | undefined;
    try {
      value = await job.run(() => job.listeners.size > 0);
      delivered = true;
    } catch {
      // A lookup job reports the failures it expects; anything else is a defect. Its views keep what they show.
      diagnostics.report({ code: 'ratings_lookup.failed' });
    } finally {
      if (jobs.get(id) === job) jobs.delete(id);
      if (delivered) {
        for (const listener of job.listeners) {
          if (!ticket.valid()) break;
          void deliver(listener, value as T, diagnostics);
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
      const job = jobs.get(id) ?? { run, listeners: new Set<Listener<T>>(), running: false };
      // A separate wrapper lets the same callback hold two independent registrations.
      const registration: Listener<T> = value => listener(value);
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
