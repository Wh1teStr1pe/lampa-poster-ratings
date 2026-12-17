import type { Diagnostics } from '../../ports/system/diagnostics';

// Only speculative work uses this window. A foreground binding always joins
// the normal queue and may fetch any title, including one skipped here.
const width = 4;
const emptyThreshold = 8;
const sampleEvery = 4;

export function prefetchWindow<T>(items: readonly T[], diagnostics: Diagnostics, mustVisit: (item: T) => boolean) {
  let index = 0, misses = 0, skipped = 0, resume = 0;
  let productive = false;
  const deferred: T[] = [];
  return {
    next(): T | undefined {
      if (misses < emptyThreshold && resume < deferred.length) return deferred[resume++];
      while (index < items.length) {
        const item = items[index++]!;
        if (misses < emptyThreshold || mustVisit(item)) return item;
        if (++skipped === sampleEvery || index === items.length) {
          skipped = 0;
          diagnostics.measure?.('prefetchProbes');
          return item;
        }
        deferred.push(item);
        diagnostics.measure?.('deferred');
      }
    },
    feedback(useful: boolean) {
      diagnostics.measure?.('backgroundSamples');
      if (useful) {
        productive = true;
        diagnostics.measure?.('backgroundUseful');
        misses = skipped = 0;
      } else misses++;
    },
    start(run: (item: T) => Promise<void>, active: () => boolean, fastNavigation: boolean) {
      // While rows turn over faster than ratings arrive, keep only the two
      // physical slots fed. A productive result restores the normal window.
      let workers = fastNavigation ? 2 : width;
      const worker = async () => {
        while (active()) {
          const item = this.next();
          if (!item) return;
          try { await run(item); }
          catch { diagnostics.report({ code: 'ratings_lookup.failed' }); }
          if (productive && workers < width && active()) {
            const extra = width - workers;
            workers = width;
            for (let i = 0; i < extra; i++) void worker();
          }
        }
      };
      for (let i = 0; i < workers; i++) void worker();
    },
  };
}
