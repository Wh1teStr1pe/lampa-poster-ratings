import { RequestError } from '../../application/ports/system/query_engine';
import type { Scheduler } from '../../application/ports/system/scheduler';

export const browserScheduler = Object.freeze<Scheduler>({
  after(ms, run) {
    try {
      const timer = setTimeout(run, ms);
      return () => clearTimeout(timer);
    } catch (reason) { throw new RequestError('failed', reason); }
  },
});
