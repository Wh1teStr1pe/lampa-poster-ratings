import { cacheKey, type MediaKey, type Ratings } from '../../domain/value_objects/ratings';

type Listener = (ratings: Ratings) => void;
type Load = (interested: () => boolean) => Promise<Ratings>;
interface Job {
  load: Load;
  listeners: Set<Listener>;
  running: boolean;
}

async function notify(listener: Listener, ratings: Ratings) {
  try {
    await listener(ratings);
  } catch {
    // A renderer can throw or reject after it is detached. Other subscribers still receive the result.
  }
}

export function shareRatingRequests() {
  const jobs = new Map<string, Job>();
  let active = 0;

  async function run(key: string, job: Job) {
    try {
      const ratings = await job.load(() => job.listeners.size > 0);
      for (const update of job.listeners) void notify(update, ratings);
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
    subscribe(media: MediaKey, update: Listener, load: Load) {
      const key = cacheKey(media);
      const job = jobs.get(key) ?? { load, listeners: new Set<Listener>(), running: false };
      const listener: Listener = ratings => update(ratings);
      job.listeners.add(listener);
      jobs.set(key, job);
      pump();
      return () => {
        job.listeners.delete(listener);
        if (!job.running && !job.listeners.size && jobs.get(key) === job) jobs.delete(key);
      };
    },
    clear() {
      for (const job of jobs.values()) job.listeners.clear();
      jobs.clear();
    },
  };
}
