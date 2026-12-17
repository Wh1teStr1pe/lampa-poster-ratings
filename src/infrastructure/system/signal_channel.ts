import { signal } from '@preact/signals-core';
import type { Channel } from '../../application/ports/system/channel';

// Signals batch nested notifications, even across different titles. A subscriber
// drains every event it was present for. Only the revision survives delivery.
export function signalChannel<T>(): Channel<T> {
  const revision = signal(0);
  const subscribers = new Set<T[]>();
  return {
    listen(listener) {
      const inbox: T[] = [];
      subscribers.add(inbox);
      const stop = revision.subscribe(() => {
        for (const value of inbox.splice(0)) {
          if (!subscribers.has(inbox)) break;
          listener(value);
        }
      });
      return () => {
        subscribers.delete(inbox);
        inbox.length = 0;
        stop();
      };
    },
    send(event) {
      for (const inbox of subscribers) inbox.push(event);
      revision.value = revision.peek() + 1;
    },
  };
}
