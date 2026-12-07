import type { Scheduler } from '../../application/ports/system/scheduler';

export const browserScheduler = Object.freeze<Scheduler>({
  after(ms, run) {
    const timer = setTimeout(run, ms);
    return () => clearTimeout(timer);
  },
});
