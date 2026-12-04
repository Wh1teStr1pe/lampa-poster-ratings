import type { Diagnostics } from '../ports/system/diagnostics';

// Delivers a value to a view. A view can throw or reject after it is detached; that
// failure is reported and isolated, so other views and later work still run.
export async function deliver<T>(listener: (value: T) => unknown, value: T, diagnostics: Diagnostics) {
  try {
    await listener(value);
  } catch {
    diagnostics.report({ code: 'view.failed' });
  }
}
