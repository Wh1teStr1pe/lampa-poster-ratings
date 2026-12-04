import { PortError } from '../port_error';

export interface DiagnosticEvent {
  // A stable machine-readable code, for example "ratings_storage.timeout".
  readonly code: string;
  readonly detail?: string;
}

// Background failures that the plugin recovers from on its own.
export interface Diagnostics {
  report(event: DiagnosticEvent): void;
}

// The event for a caught failure: a typed port failure keeps its code and cause.
export function diagnosticFor(error: unknown, fallbackCode: string): DiagnosticEvent {
  if (!(error instanceof PortError)) return { code: fallbackCode };
  const cause = error.reason instanceof Error ? error.reason.message : undefined;
  return cause ? { code: error.code(), detail: cause } : { code: error.code() };
}
