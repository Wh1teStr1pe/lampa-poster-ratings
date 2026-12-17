import type { Engine } from '../ports/system/lifecycle';
export function flows(engine: Engine) {
  const close = { CLOSE: 'disposed' } as const;
  const finish = { RESET: 'cancelled', FINISH: 'done' } as const;
  return {
    createView: engine('new', {
      new: { LOCAL: 'local', DELAY: 'delay' },
      local: close,
      delay: { REFUSED: 'settled', TIMER: 'reading', ...close },
      reading: { JOIN: 'subscribed', RESULT: 'settled', ...close },
      subscribed: { REFUSED: 'settled', RESULT: 'settled', ...close },
      settled: close,
      disposed: {},
    }),
    createJob: engine('queued', {
      queued: { START: 'working', RESET: 'cancelled' },
      working: { ARM: 'interruptible', LEAVE: 'draining', ...finish },
      yielding: { REQUEUE: 'queued', ...finish },
      interruptible: { YIELD: 'yielding', DISARM: 'working', LEAVE: 'grace', ...finish },
      grace: { RETURN: 'interruptible', DISARM: 'draining', ABORT: 'cancelled', ...finish },
      draining: { RETURN: 'working', ARM: 'grace', ...finish },
      cancelled: {},
      done: {},
    }),
  };
}
