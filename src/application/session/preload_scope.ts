import type { Clock } from '../ports/system/clock';
import { mediaKeyId, type MediaKey, type MediaKeyId } from '../../domain/value_objects/media_key';
import type { Diagnostics } from '../ports/system/diagnostics';
import type { LookupPriority } from './lookup_priority';
import type { Cancel } from '../ports/system/cancel';
import type { EpochTickets } from './cache_epoch';

// This scope owns speculative subscriptions only. Stopping an old list must
// never revoke the new list's claim on the same media key.
export function preloadScope(epoch: EpochTickets, diagnostics: Diagnostics, clock: Clock) {
  let previous: { started: number } | undefined;
  let firstUsefulMs = 0;
  const batches = new Set<{ keys: ReadonlySet<MediaKeyId>; warmed: Set<MediaKeyId>; close: Cancel }>();
  return {
    covers(media: MediaKey) {
      for (const batch of batches) if (batch.keys.has(mediaKeyId(media))) return true;
      return false;
    },
    displayed(media: MediaKey, priority?: LookupPriority) {
      const id = mediaKeyId(media);
      for (const batch of batches) {
        if (!batch.warmed.has(id)) continue;
        try {
          if (priority?.() === 'background') return;
        } catch { return; }
        if (batch.warmed.delete(id)) diagnostics.measure?.('backgroundViewed');
      }
    },
    reset() {
      previous = undefined;
      firstUsefulMs = 0;
      for (const batch of batches) batch.close();
    },
    open(keys: ReadonlySet<MediaKeyId>) {
      const ticket = epoch.ticket();
      const started = clock.now();
      const elapsed = previous === undefined ? Infinity : started - previous.started;
      const fastNavigation = elapsed >= 0 && elapsed < firstUsefulMs;
      const sample = { started };
      previous = sample;
      const stops = new Set<Cancel>();
      const active = () => batches.has(batch) && ticket.valid();
      const close = () => {
        if (!batches.delete(batch)) return;
        for (const stop of stops) stop();
        stops.clear();
        batch.warmed.clear();
      };
      let sampled = false;
      const batch = { keys, close, warmed: new Set<MediaKeyId>() };
      batches.add(batch);
      return {
        active, close, fastNavigation,
        warmed(media: MediaKey) {
          if (!active()) return;
          const latency = clock.now() - started;
          if (!sampled && previous === sample && latency > 0) firstUsefulMs = latency;
          sampled = true;
          batch.warmed.add(mediaKeyId(media));
        },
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
