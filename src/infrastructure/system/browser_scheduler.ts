import type { Scheduler } from '../../application/ports/scheduler';

export const browserScheduler: Scheduler = {
  after(ms, run) {
    const timer = setTimeout(run, ms);
    return () => clearTimeout(timer);
  },
};
