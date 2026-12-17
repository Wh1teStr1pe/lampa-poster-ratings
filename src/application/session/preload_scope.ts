import { mediaKeyId, type MediaKey, type MediaKeyId } from '../../domain/value_objects/media_key';
import type { Cancel } from '../ports/system/cancel';
import type { EpochTickets } from './cache_epoch';

// This scope owns speculative subscriptions only. Stopping an old list must
// never revoke the new list's claim on the same media key.
export function preloadScope(epoch: EpochTickets) {
  const batches = new Set<{ keys: ReadonlySet<MediaKeyId>; close: Cancel }>();
  return {
    covers(media: MediaKey) {
      for (const batch of batches) if (batch.keys.has(mediaKeyId(media))) return true;
      return false;
    },
    reset() { for (const batch of batches) batch.close(); },
    open(keys: ReadonlySet<MediaKeyId>) {
      const ticket = epoch.ticket();
      const stops = new Set<Cancel>();
      const active = () => batches.has(batch) && ticket.valid();
      const close = () => {
        if (!batches.delete(batch)) return;
        for (const stop of stops) stop();
        stops.clear();
      };
      const batch = { keys, close };
      batches.add(batch);
      return {
        active, close,
        add(stop: Cancel) {
          if (active()) stops.add(stop);
          else stop();
          return () => stops.delete(stop);
        },
      };
    },
  };
}

export type PreloadScope = ReturnType<typeof preloadScope>;
