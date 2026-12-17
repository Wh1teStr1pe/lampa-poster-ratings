// Re-evaluate the interests of a shared title when a slot opens. A mounted feed
// entry can enter the viewport without creating a new subscription.
export type LookupPriority = () => 'background' | 'visible' | 'detail';

interface Candidate {
  readonly running: boolean;
  readonly listeners: { values(): Iterable<LookupPriority> };
}

export function rank(job: Candidate) {
  let best = 0;
  for (const priority of job.listeners.values()) {
    const level = priority();
    if (level === 'detail') return 2;
    if (level === 'visible') best = 1;
  }
  return best;
}

// After a bounded number of overtakes, give the oldest waiting title its turn.
const maxOvertakes = 6;

export function createLookupOrder() {
  let overtakes = 0;
  return {
    next<T extends Candidate>(jobs: Iterable<T>): T | undefined {
      let oldest: T | undefined;
      let chosen: T | undefined;
      let best = -1;
      for (const job of jobs) {
        if (job.running) continue;
        oldest ??= job;
        const level = rank(job);
        if (level > best) { best = level; chosen = job; }
        if (best === 2 || overtakes >= maxOvertakes) break;
      }
      if (!oldest) return undefined;
      if (chosen === oldest) overtakes = 0;
      else overtakes++;
      return chosen;
    },
    reset() { overtakes = 0; },
  };
}
