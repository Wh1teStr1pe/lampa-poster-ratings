import { mediaKeyId, type MediaKey, type MediaKeyId } from '../../domain/value_objects/media_key';
import type { Ratings } from '../../domain/value_objects/ratings';
import type { Cancel } from '../ports/system/cancel';
import type { OpenChannel } from '../ports/system/channel';
import type { Diagnostics } from '../ports/system/diagnostics';
import type { TitleMemory } from './title_memory';
import { deliver } from './listener_delivery';

type Listener = (value: Ratings) => unknown;

// One mailbox per observed key. Finish notifying the current observers before
// processing a synchronous update from one of them. A reset discards the backlog.
function mailbox(open: OpenChannel, diagnostics: Diagnostics) {
  const channel = open<Ratings>();
  const stops = new Set<Cancel>();
  const pending: Ratings[] = [];
  let sending = false;
  return {
    listen(listener: Listener) {
      const stop = channel.listen(value => { void deliver(listener, value, diagnostics); });
      stops.add(stop);
      return () => { if (stops.delete(stop)) stop(); };
    },
    get empty() { return !stops.size; },
    publish(value: Ratings) {
      pending.push(value);
      if (sending) return;
      sending = true;
      try {
        for (const ratings of pending) channel.send(ratings);
      } finally { pending.length = 0; sending = false; }
    },
    clear() {
      pending.length = 0;
      for (const stop of stops) stop();
      stops.clear();
    },
  };
}

export function createTitleUpdates(memory: Pick<TitleMemory, 'hold'>, diagnostics: Diagnostics, open: OpenChannel) {
  const groups = new Map<MediaKeyId, ReturnType<typeof mailbox>>();
  return {
    hold(key: MediaKey, listener?: Listener): Cancel {
      const id = mediaKeyId(key);
      const release = memory.hold(id);
      if (!listener) return release;
      const group = groups.get(id) ?? mailbox(open, diagnostics);
      groups.set(id, group);
      const stop = group.listen(listener);
      return () => {
        stop();
        release();
        if (group.empty && groups.get(id) === group) groups.delete(id);
      };
    },
    publish(id: MediaKeyId, ratings: Ratings) { groups.get(id)?.publish(ratings); },
    clear() {
      for (const group of groups.values()) group.clear();
      groups.clear();
    },
  };
}
