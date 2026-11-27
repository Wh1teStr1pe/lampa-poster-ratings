export interface CardRatingsInput {
  readonly type: 'movie' | 'tv';
  readonly id: string | number | null;
  readonly imdb: string | number | null;
  readonly kp: string | number | null;
}

export interface DisplayedRatings {
  readonly imdb: string | null;
  readonly kp: string | null;
}

export interface DisplayPreferences {
  readonly imdb: boolean;
  readonly kp: boolean;
  readonly enrich: boolean;
}

export interface DisplayRequest {
  readonly signature: string;
  // A bound view can retain its last observation if the shared memory entry was evicted.
  current(previous?: DisplayedRatings): DisplayedRatings;
  cached?(): Promise<DisplayedRatings>;
  refresh?(draw: (ratings: DisplayedRatings) => void): () => void;
}

export interface DisplayPosterRatings {
  prepare(input: CardRatingsInput | null, options: DisplayPreferences): DisplayRequest;
  clear(): Promise<void>;
}
