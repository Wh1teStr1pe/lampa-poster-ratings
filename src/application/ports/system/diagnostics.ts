export interface DiagnosticEvent {
  // A stable machine-readable code, for example "ratings_storage.timeout".
  readonly code: string;
  readonly detail?: string;
}

// Background failures that the plugin recovers from on its own.
export interface Diagnostics {
  report(event: DiagnosticEvent): void;
  measure?(name: Metric, amount?: number): void;
}

export type Metric =
  | 'memoryHits' | 'trackedTitles' | 'diskReads' | 'diskHits' | 'joined' | 'cancelled'
  | 'directAttempts' | 'nativeAttempts' | 'fallbacks' | 'withScores' | 'emptyResponses'
  | 'firstScoreMs' | 'firstScoreSamples' | 'queueMs' | 'queueSamples' | 'failures'
  | 'rateLimited' | 'preempted' | 'deferred' | 'sourceProbes' | 'routeProbes' | 'prefetchProbes' | 'backgroundViewed' | 'backgroundUseful' | 'backgroundSamples';
