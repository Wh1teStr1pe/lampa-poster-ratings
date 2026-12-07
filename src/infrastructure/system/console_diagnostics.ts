import type { Diagnostics } from '../../application/ports/system/diagnostics';

// Background failures are expected on a TV box, so they go to the debug log only.
export const consoleDiagnostics = Object.freeze<Diagnostics>({
  report(event) {
    console.debug('[poster-ratings] ' + event.code + (event.detail ? ': ' + event.detail : ''));
  },
});
