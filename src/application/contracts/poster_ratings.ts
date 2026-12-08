// The public contract between the Lampa presentation and the application.
// It has no imports, so presentation never sees domain or application internals.

export interface CardRatingsInput {
  readonly type: 'movie' | 'tv';
  // An explicit TMDB ID on the card.
  readonly tmdbId: string | number | null;
  // The catalog's own ID for the title.
  readonly catalogId: string | number | null;
  // The catalog that produced the card, if the card names one.
  readonly catalog: string | null;
  readonly imdb: string | number | null;
  readonly kp: string | number | null;
}

export interface DisplayPreferences {
  readonly imdb: boolean;
  readonly kp: boolean;
  readonly enrich: boolean;
}

export interface DisplayedRatings {
  readonly imdb: string | null;
  readonly kp: string | null;
}

export interface PosterRatingsOutput {
  // A returned promise is awaited; a failed drawing never affects other views.
  show(ratings: DisplayedRatings): unknown;
  // Whether the output still shows the prepared card. It may rebind itself when it does not.
  isCurrent(): boolean;
}

// What a plan reads to decide whether a tracking goes on.
export interface PendingTracking {
  // A refresh is scheduled or in flight.
  readonly pending: boolean;
}

export interface PosterTracking extends PendingTracking {
  // Draws the current ratings from memory again.
  redraw(): void;
  dispose(): void;
}

export interface PosterRatingsPlan {
  // Equal signatures describe the same card and preferences.
  readonly signature: string;
  readonly refreshes: boolean;
  // Whether a tracking of the same signature and view can go on instead of starting again.
  keeps(tracking: PendingTracking): boolean;
  start(output: PosterRatingsOutput): PosterTracking;
}

export interface PosterRatingsService {
  // Synchronous and without side effects, so a view can compare plans before starting work.
  // The plan reflects the title memory and the clock at the moment of the call.
  prepare(input: CardRatingsInput | null, preferences: DisplayPreferences): PosterRatingsPlan;
  // Rejects if the persistent cache could not be cleared.
  clear(): Promise<void>;
}
