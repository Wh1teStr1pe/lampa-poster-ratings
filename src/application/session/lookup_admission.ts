import type { DispatchFactory } from '../ports/system/dispatch';
import type { Factory } from '../ports/system/lifecycle';
import type { MediaKeyId } from '../../domain/value_objects/media_key';
import type { Cancel } from '../ports/system/cancel';
import type { Diagnostics } from '../ports/system/diagnostics';
import { createLookupOrder, rank, type LookupPriority } from './lookup_priority';

export const concurrentLookups = 2;
export type Attempt = { readonly id: MediaKeyId; readonly sequence: number };
function reservation(id: MediaKeyId, sequence: number, createJob: Factory) {
  const flow = createJob();
  let wake: Cancel | undefined;
  return {
    id,
    attempt: { id, sequence },
    listeners: new Map<object, LookupPriority>(),
    claimed: false,
    yielded: false,
    interrupt: undefined as Cancel | undefined,
    flow,
    release: undefined as Cancel | undefined,
    get running() {
      return !['queued', 'done', 'cancelled'].includes(flow.state());
    },
    get discarded() {
      return flow.state() === 'cancelled';
    },
    wait() {
      return new Promise<void>(resolve => {
        wake = resolve;
      });
    },
    resume() {
      wake?.();
      wake = undefined;
    },
  };
}
type Slot = ReturnType<typeof reservation>;

// The provider may not physically abort. Never give its slot to the next title before completion.
export function createAdmission(diagnostics: Diagnostics, createJob: Factory, dispatch: DispatchFactory) {
  const slots = new Map<MediaKeyId, Slot>();
  const order = createLookupOrder();
  let sequence = 0;
  const pool = dispatch(concurrentLookups);
  // The key registry owns the backlog. Keep at most one spare pull in p-queue,
  // even when an entire screen is replaced repeatedly.
  let workers = 0;
  function pump() {
    if (workers > concurrentLookups) return;
    workers++;
    const issued = sequence;
    void pool
      .add(async () => {
        const task = order.next(slots.values());
        if (!task) return;
        task.flow.send('START');
        await new Promise<void>(resolve => {
          task.release = resolve;
          task.resume();
        });
      })
      .catch(() => {
        // Reject one pending pull from this generation. A failed executor
        // must not resubmit the same job forever or discard a later request.
        const refused = [...slots.values()].find(s => !s.running && s.attempt.sequence <= issued);
        if (refused) discard(refused);
        diagnostics.report({ code: 'ratings_lookup.failed' });
      })
      .finally(() => {
        workers--;
        if (workers < concurrentLookups && [...slots.values()].some(slot => !slot.running)) pump();
      });
  }
  function discard(task: Slot) {
    if (slots.get(task.id) === task) slots.delete(task.id);
    task.flow.send('RESET');
    task.flow.stop();
    task.listeners.clear();
    task.resume();
  }
  return {
    current: (id: MediaKeyId) => slots.get(id),
    reserve(id: MediaKeyId, priority: LookupPriority) {
      const previous = slots.get(id);
      const task = previous ?? reservation(id, ++sequence, createJob),
        entry = {};
      if (previous) {
        task.flow.send('RETURN');
        diagnostics.measure?.('joined');
      }
      slots.set(id, task);
      task.listeners.set(entry, () => {
        try {
          return priority();
        } catch {
          diagnostics.report({ code: 'view.failed' });
          task.listeners.set(entry, () => 'background');
          return 'background';
        }
      });
      if (!previous) pump();
      return { entry, task };
    },
    discard,
    // Preempt only a cancellable, exclusively background attempt. A physical
    // slot is not released until the interrupted transport acknowledges it.
    preferDetail(detail: Slot, held: (id: MediaKeyId) => boolean) {
      if (detail.running || rank(detail) !== 2) return;
      const active = [...slots.values()].filter(slot => slot.running);
      if (active.length < concurrentLookups || active.some(s => s.flow.state() === 'yielding')) return;
      const victim = active.find(s => !s.yielded && s.flow.state() === 'interruptible'
        && s.interrupt && !held(s.id) && rank(s) === 0);
      if (!victim?.interrupt) return;
      victim.yielded = true;
      victim.flow.send('YIELD');
      diagnostics.measure?.('preempted');
      victim.interrupt();
    },
    requeue(task: Slot) {
      task.interrupt = undefined;
      task.flow.send('REQUEUE');
      task.release?.();
      task.release = undefined;
      pump();
    },
    finish(task: Slot) {
      if (slots.get(task.id) === task) slots.delete(task.id);
      if (!task.discarded) {
        task.flow.send('FINISH');
        task.flow.stop();
      }
      task.release?.();
      task.release = undefined;
    },
    clear() {
      order.reset();
      for (const task of slots.values()) discard(task);
    },
  };
}
