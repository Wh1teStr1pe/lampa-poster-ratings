import PQueue from 'p-queue';
import type { DispatchFactory } from '../../application/ports/system/dispatch';
import { RequestError } from '../../application/ports/system/query_engine';
export const dispatch: DispatchFactory = capacity => {
  const pool = new PQueue({ concurrency: capacity });
  return {
    async add(run) {
      try {
        await pool.add(run);
      } catch (reason) {
        throw new RequestError('failed', reason);
      }
    },
  };
};
