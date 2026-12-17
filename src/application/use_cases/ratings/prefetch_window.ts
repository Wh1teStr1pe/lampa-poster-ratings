import type { Diagnostics } from '../../ports/system/diagnostics';

// Only speculative work uses this window. A foreground binding always joins
// the normal queue and may fetch any title, including one skipped here.
const width = 4;
const emptyThreshold = 8;
const sampleEvery = 4;

export function prefetchWindow<T>(items: readonly T[], diagnostics: Diagnostics, mustVisit: (item: T) => boolean) {
  let index = 0, misses = 0, skipped = 0, resume = 0;
  const deferred: T[] = [];
  return {
    next(): T | undefined {
      if (misses < emptyThreshold && resume < deferred.length) return deferred[resume++];
      while (index < items.length) {
        const item = items[index++]!;
        if (misses < emptyThreshold || mustVisit(item)) return item;
        if (++skipped === sampleEvery || index === items.length) {
          skipped = 0;
          diagnostics.measure?.('probes');
          return item;
        }
        deferred.push(item);
        diagnostics.measure?.('deferred');
      }
    },
    feedback(useful: boolean) {
      diagnostics.measure?.('backgroundSamples');
      if (useful) {
        diagnostics.measure?.('backgroundUseful');
        misses = skipped = 0;
      } else misses++;
    },
    start(run: (item: T) => Promise<void>, active: () => boolean) {
      const worker = async () => {
        while (active()) {
          const item = this.next();
          if (!item) return;
          try { await run(item); }
          catch { diagnostics.report({ code: 'ratings_lookup.failed' }); }
        }
      };
      for (let i = 0; i < width; i++) void worker();
    },
  };
}
