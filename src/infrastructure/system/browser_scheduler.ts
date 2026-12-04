import type { Scheduler } from '../../application/ports/system/scheduler';

export const browserScheduler: Scheduler = {
  after(ms, run) {
    const timer = setTimeout(run, ms);
    return () => clearTimeout(timer);
  },
};
