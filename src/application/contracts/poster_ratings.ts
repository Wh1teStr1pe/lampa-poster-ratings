// The public contract between the Lampa presentation and the application.
// It has no imports, so presentation never sees domain or application internals.

interface CatalogIdentity {
  readonly type: 'movie' | 'tv';
  // An explicit TMDB ID on the card.
  readonly tmdbId: string | number | null;
  // The catalog's own ID for the title.
  readonly catalogId: string | number | null;
  // The catalog that produced the card, if the card names one.
  readonly catalog: string | null;
}

export interface CardRatingsInput extends CatalogIdentity {
  // The catalog's own average is local to this card, outside the shared ratings cache.
  readonly voteAverage?: string | number | null;
  // Inline metadata can change independently of its poster. Display it locally.
  // Data handed over from another screen must identify its original title.
  readonly inline?: DisplayedRatings & { readonly owner?: CatalogIdentity };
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
  // Read when prioritizing work and counting a foreground display of a warmed title.
  priority?(): 'detail' | 'visible' | 'background';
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
  // Retain the last observed input while both rating sources are off.
  readonly observation: CardRatingsInput | null;
  // Immediate scores for a newly mounted poster. No storage or network work.
  preview(): DisplayedRatings;
  readonly tmdb: string | null;
  // Equal signatures describe the same card and preferences.
  readonly signature: string;
  readonly refreshes: boolean;
  // Whether a tracking of the same signature and view can go on instead of starting again.
  keeps(tracking: PendingTracking): boolean;
  start(output: PosterRatingsOutput): PosterTracking;
}

export interface PosterRatingsService {
  // Synchronous and without side effects, so a view can compare plans before starting work.
  // Only supply previous for a rebind of the same view to avoid replaying stale scores.
  prepare(input: CardRatingsInput | null, preferences: DisplayPreferences, previous?: CardRatingsInput | null): PosterRatingsPlan;
  // Start warming this list and return a function that withdraws outstanding interest.
  // Reusing an immutable snapshot must not reapply scores that another row updated.
  preload(inputs: readonly CardRatingsInput[], preferences: DisplayPreferences, previous?: readonly CardRatingsInput[]): () => void;
  // Rejects if the persistent cache could not be cleared.
  clear(): Promise<void>;
}
