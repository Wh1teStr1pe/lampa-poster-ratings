import type { Cancel } from '../ports/system/cancel';

// The cancellable steps of one view. Cancelling stops every step started so far, and a
// step added afterwards stops at once.
export interface Interest {
  readonly active: boolean;
  add(stop: Cancel): Cancel;
  cancel(): void;
}

export function createInterest(): Interest {
  const stops = new Set<Cancel>();
  let active = true;
  return {
    get active() { return active; },
    add(stop) {
      const release = () => { if (stops.delete(release)) stop(); };
      stops.add(release);
      if (!active) release();
      return release;
    },
    cancel() { active = false; for (const release of stops) release(); },
  };
}
