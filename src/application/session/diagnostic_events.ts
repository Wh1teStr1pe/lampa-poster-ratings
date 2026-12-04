import type { DiagnosticEvent } from '../ports/system/diagnostics';
import { PortError } from '../ports/errors/port_error';

// The event for a caught failure: a typed port failure keeps its code and cause.
export function diagnosticFor(error: unknown, fallbackCode: string): DiagnosticEvent {
  if (!(error instanceof PortError)) return { code: fallbackCode };
  const cause = error.reason instanceof Error ? error.reason.message : undefined;
  return cause ? { code: error.code(), detail: cause } : { code: error.code() };
}
