import { bindCancellation } from './cancellation';
import { transportBudget } from './transport_budget';
import { RatingsSourceError, type RegisterCancellation } from '../../../application/ports/external/ratings_source';
import { Throttled } from './retry_after';

type Stop = () => void;
type Handoff = (dispatch: () => Promise<unknown>) => Promise<unknown>;

// A source-wide pause outlives a screen and a cache reset. Exactly one
// waiting operation may probe the source when the pause expires.
export function sourcePause(limited: () => void, probe: () => void) {
  const take = transportBudget();
  let until = 0, failures = 0, probing = false;
  let generation = Symbol();
  const waiting = new Set<Stop>();
  const turns = new Set<symbol>();
  function notify() {
    for (const resume of [...waiting]) resume();
  }

  function delay(ms: number, register?: RegisterCancellation): Promise<void> {
    return new Promise((resolve, reject) => {
      const binding = bindCancellation(register, cancel);
      const timer = Number.isFinite(ms) ? setTimeout(resume, Math.min(ms, 2_147_483_647)) : undefined;
      function finish() {
        if (!waiting.delete(resume)) return false;
        clearTimeout(timer);
        binding.release();
        return true;
      }
      function resume() { if (finish()) resolve(); }
      waiting.add(resume);
      function cancel() { if (finish()) reject(new RatingsSourceError('cancelled')); }
      try { binding.attach(); } catch { cancel(); }
    });
  }

  function next() {
    if (probing) return Infinity;
    const wait = until - Date.now();
    return wait > 0 ? wait : take();
  }
  return async (run: (handoff: Handoff) => Promise<unknown>, register?: RegisterCancellation) => {
    // A later arrival must not spend the token an earlier waiter is waking for.
    const turn = Symbol();
    turns.add(turn);
    try {
      for (;;) {
        const wait = turns.values().next().value === turn ? next() : Infinity;
        if (!wait) break;
        await delay(wait, register);
      }
    } finally {
      turns.delete(turn);
      if (turns.size) notify();
    }
    const ticket = generation;
    const testing = until !== 0;
    if (testing) { probing = true; probe(); }
    try {
      const result = await run(async dispatch => {
        // Let already queued cancellations and 429 responses settle before admission.
        // No await may separate the generation check from native dispatch.
        await Promise.resolve();
        while (ticket === generation) {
          const wait = take();
          if (!wait) return dispatch();
          await delay(wait, register);
        }
        throw new RatingsSourceError('rate_limited');
      });
      if (testing && ticket === generation) { failures = 0; until = 0; }
      return result;
    } catch (error) {
      if (error instanceof Throttled) {
        generation = Symbol();
        const base = Math.min(60_000, 5000 * 2 ** Math.min(failures++, 4));
        const wait = error.waitMs ?? Math.floor(base * (0.8 + Math.random() * 0.2));
        until = Math.max(until, Date.now() + Math.max(1000, wait));
        limited();
      } else if (testing && ticket === generation && !(error instanceof RatingsSourceError && error.kind === 'cancelled')) {
        until = Date.now() + 5000;
      }
      throw error;
    } finally {
      if (testing) { probing = false; notify(); }
    }
  };
}
