import type { RegisterCancellation } from '../../../application/ports/external/ratings_source';
import { RatingsSourceError } from '../../../application/ports/external/ratings_source';

// The owner may cancel synchronously while the registration is still returning.
// A broken cleanup must never prevent settlement of the original operation.
export function bindCancellation(register: RegisterCancellation | undefined, cancel: () => void) {
  let released = false;
  let detach: (() => void) | undefined;
  function release() {
    released = true;
    const stop = detach;
    detach = undefined;
    // Stryker disable next-line OptionalChaining: The cleanup guard also catches a missing detach callback.
    try { stop?.(); } catch { /* Already detached by the owner. */ }
  }
  return {
    release,
    attach() {
      try { detach = register?.(cancel); }
      catch { throw new RatingsSourceError('cancelled'); }
      if (released) release();
    },
  };
}

// A native operation cannot be interrupted. Recheck ownership after the last
// await, then detach the guard before entering the host synchronously.
export function checkAdmission(register: RegisterCancellation | undefined) {
  if (!register) return;
  let cancelled = false;
  const guard = bindCancellation(register, () => { cancelled = true; });
  guard.attach();
  guard.release();
  if (cancelled) throw new RatingsSourceError('cancelled');
}
