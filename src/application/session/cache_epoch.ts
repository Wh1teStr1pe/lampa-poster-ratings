// A cache reset starts a new epoch. Work started in an earlier epoch must not
// write to the cache or reach a view.
export interface EpochTicket {
  valid(): boolean;
}

export interface CacheEpoch {
  advance(): void;
  ticket(): EpochTicket;
}

export function createCacheEpoch(): CacheEpoch {
  let epoch = 0;
  return {
    advance() { epoch++; },
    ticket() {
      const issued = epoch;
      return { valid: () => issued === epoch };
    },
  };
}
