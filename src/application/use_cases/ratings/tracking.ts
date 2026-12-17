import type { TitleRatings } from '../../dto/title_ratings';
import type { PosterQuery } from '../../dto/poster_query';

// The output boundary of this use case, implemented by a view.
export interface RatingsView {
  // A returned promise is awaited; a failed drawing is reported and isolated.
  show(ratings: TitleRatings): unknown;
  // Whether the view still shows this query. The view may rebind itself when it does not.
  isCurrent(): boolean;
  // Read when prioritizing work and counting a foreground display of a warmed title.
  priority?(): 'detail' | 'visible' | 'background';
}

// What a plan reads to decide whether a tracking goes on.
export interface PendingTracking {
  // A refresh is scheduled or in flight.
  readonly pending: boolean;
}

export interface Tracking extends PendingTracking {
  redraw(): void;
  dispose(): void;
}

export interface TrackPlan {
  preview(): TitleRatings;
  readonly refreshes: boolean;
  // Whether an existing tracking of the same query and view can go on instead of starting again.
  keeps(tracking: PendingTracking): boolean;
  start(view: RatingsView): Tracking;
}

// Keeps one view's ratings current: memory first, then the stored title, then a delayed refresh.
export type TrackPosterRatings = (query: PosterQuery, previous?: PosterQuery) => TrackPlan;
