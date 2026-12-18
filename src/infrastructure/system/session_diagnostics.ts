import type { Diagnostics, Metric } from '../../application/ports/system/diagnostics';

// Only counters leave this closure. No title keys, payloads, timings per title or URLs.
export function sessionDiagnostics(log: Diagnostics, target: object): Diagnostics {
  const values: Partial<Record<Metric, number>> = {};
  function measure(name: Metric, amount = 1) {
    if (Number.isFinite(amount)) values[name] = (values[name] ?? 0) + Math.max(0, amount);
  }
  const snapshot = () => Object.freeze({ ...values });
  for (const key of ['ratemifyMetrics', 'lampaPosterRatingsMetrics']) {
    try {
      if (!(key in target)) Object.defineProperty(target, key, { configurable: true, value: snapshot });
    } catch { /* A locked window still permits local counters. */ }
  }
  return {
    measure,
    report(event) {
      measure(event.code === 'ratings_source.native_fallback' ? 'fallbacks' : 'failures');
      log.report(event);
    },
  };
}
