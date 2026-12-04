export interface DiagnosticEvent {
  // A stable machine-readable code, for example "ratings_storage.timeout".
  readonly code: string;
  readonly detail?: string;
}

// Background failures that the plugin recovers from on its own.
export interface Diagnostics {
  report(event: DiagnosticEvent): void;
}
