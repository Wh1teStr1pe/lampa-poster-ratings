import type { DispatchFactory } from '../ports/system/dispatch';
import type { Factory } from '../ports/system/lifecycle';
import { mediaKeyId, type MediaKey, type MediaKeyId } from '../../domain/value_objects/media_key';
import type { Cancel } from '../ports/system/cancel';
import type { Diagnostics } from '../ports/system/diagnostics';
import type { EpochTickets } from './cache_epoch';
import type { RegisterCancellation } from '../ports/external/ratings_source';
import { RequestError, type Requests } from '../ports/system/query_engine';
import { createLookupHolds } from './lookup_holds';
import { createAdmission, type Attempt } from './lookup_admission';
import type { LookupPriority } from './lookup_priority';
import { deliver } from './listener_delivery';

export { concurrentLookups } from './lookup_admission';
export type Listener<T> = (value: T) => unknown;
export type LookupJob<T> = (interested: () => boolean, onCancel?: RegisterCancellation) => Promise<T>;
export type JoinRunning<T> = (media: MediaKey, listener: Listener<T>, priority?: LookupPriority) => Cancel | undefined;
export interface RefreshSubscriptions<T> {
  readonly joinRunning?: JoinRunning<T>;
  hold?(media: MediaKey): Cancel;
  subscribe(media: MediaKey, listener: Listener<T>, run: LookupJob<T>, priority?: LookupPriority): Cancel;
}
export interface RefreshReset {
  clear(): void;
}
export type RefreshQueue<T> = RefreshSubscriptions<T> & RefreshReset;

// Priorities and physical slots follow the transport. Each subscriber joins the library request directly.
export function createRefreshQueue<T>(
  epoch: EpochTickets,
  diagnostics: Diagnostics,
  requests: Requests<Attempt, T>,
  createJob: Factory,
  dispatch: DispatchFactory
): RefreshQueue<T> {
  const gate = createAdmission(diagnostics, createJob, dispatch);
  const holds = createLookupHolds(review);
  function review(id: MediaKeyId) {
    const slot = gate.current(id);
    if (!slot || slot.listeners.size || holds.has(id)) return;
    if (!slot.running) {
      gate.discard(slot);
      requests.cancel(slot.attempt);
      return;
    }
    slot.flow.send('LEAVE');
    void Promise.resolve().then(() => {
      if (gate.current(id) !== slot || slot.listeners.size || holds.has(id) || !slot.interrupt || slot.flow.state() !== 'grace') return;
      gate.discard(slot);
      requests.cancel(slot.attempt);
    });
  }
  function subscribe(media: MediaKey, listener: Listener<T>, run: LookupJob<T>, priority: LookupPriority = () => 'visible') {
    const id = mediaKeyId(media),
      ticket = epoch.ticket();
    const slot = gate.reserve(id, priority);
    const lease = slot.entry;
    const task = slot.task;
    if (!task.running) void Promise.resolve().then(() => gate.preferDetail(task, holds.has));
    const valid = () => ticket.valid() && gate.current(id) === task;
    const interested = () => valid() && (task.listeners.size > 0 || holds.has(id));
    const result = requests.run(task.attempt, async onStop => {
      onStop(() => task.interrupt?.());
      const execute = () =>
        run(interested, stop => {
          if (!valid()) {
            stop();
            return () => {};
          }
          task.interrupt = stop;
          task.flow.send('ARM');
          if (!interested()) review(id);
          return () => {
            if (task.interrupt === stop) {
              task.interrupt = undefined;
              if (!task.discarded) task.flow.send('DISARM');
            }
          };
        });
      try {
        for (;;) {
          if (!task.running) await task.wait();
          if (!valid()) throw new RequestError('cancelled');
          const result = await execute();
          if (task.flow.state() !== 'yielding' || !interested()) return result;
          gate.requeue(task);
        }
      } catch (error) {
        if (valid()) diagnostics.report({ code: 'ratings_lookup.failed' });
        throw error;
      } finally {
        gate.finish(task);
      }
    });
    let open = true;
    void result
      .then(
        value => {
          if (open && ticket.valid() && !task.discarded) void deliver(listener, value, diagnostics);
        },
        () => {}
      )
      .finally(() => {
        open = false;
        task.listeners.delete(lease);
      });
    return () => {
      if (!open) return;
      open = false;
      task.listeners.delete(lease);
      if (gate.current(id) === task) review(id);
    };
  }
  return {
    subscribe,
    hold: holds.hold,
    joinRunning(media, listener, priority) {
      if (!gate.current(mediaKeyId(media))?.running) return undefined;
      return subscribe(
        media,
        listener,
        async () => {
          throw new RequestError('failed');
        },
        priority
      );
    },
    clear() {
      holds.clear();
      gate.clear();
      requests.clear();
    },
  };
}
