// A cache reset starts a new epoch. Work started in an earlier epoch must not
// write to the cache or reach a view.
export interface EpochTicket {
  valid(): boolean;
}

// What ordinary work needs: a ticket to check later.
export interface EpochTickets {
  ticket(): EpochTicket;
}

// Only a cache reset starts a new epoch.
export interface EpochReset {
  advance(): void;
}

export type CacheEpoch = EpochTickets & EpochReset;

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
