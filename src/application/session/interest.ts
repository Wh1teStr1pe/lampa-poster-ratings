import type { Cancel } from '../ports/system/cancel';

// The cancellable steps of one view. Cancelling stops every step started so far, and a
// step added afterwards stops at once.
export interface Interest {
  readonly active: boolean;
  add(stop: Cancel): void;
  cancel(): void;
}

export function createInterest(): Interest {
  const stops: Cancel[] = [];
  let active = true;
  return {
    get active() { return active; },
    add(stop) { if (active) stops.push(stop); else stop(); },
    cancel() { active = false; stops.splice(0).forEach(stop => stop()); },
  };
}
