import type { RatedTitle } from '../../domain/entities/rated_title';
import { pick, type Ratings } from '../../domain/value_objects/ratings';
import { selectsAny } from '../../domain/value_objects/source_selection';
import type { PosterQuery } from '../dto/poster_query';
import type { Clock } from '../ports/clock';
import type { Cancel, Scheduler } from '../ports/scheduler';
import type { CacheEpoch } from '../session/cache_epoch';
import { deliver } from '../session/listener_delivery';
import type { TitleStore } from '../session/title_store';
import type { ObserveCard } from './observe_card';
import type { RefreshTitleRatings } from './refresh_title_ratings';
import type { ShowPosterRatings } from './show_poster_ratings';

// A poster must stay visible this long before its ratings are refreshed.
export const visibilityDelayMs = 300;

export interface RatingsView {
  // A returned promise is awaited; a rejected drawing is isolated like a thrown one.
  show(ratings: Ratings): unknown;
  // Whether the view still shows this query. The view may rebind itself when it does not.
  isCurrent(): boolean;
}

export interface Tracking {
  // A refresh is scheduled or in flight.
  readonly pending: boolean;
  redraw(): void;
  dispose(): void;
}

export interface TrackPlan {
  readonly refreshes: boolean;
  start(view: RatingsView): Tracking;
}

// Keeps one view's ratings current: memory first, then the stored title, then a delayed refresh.
export type TrackPosterRatings = (query: PosterQuery) => TrackPlan;

export interface TrackDependencies {
  readonly store: TitleStore;
  readonly epoch: CacheEpoch;
  readonly clock: Clock;
  readonly scheduler: Scheduler;
  readonly show: ShowPosterRatings;
  readonly observe: ObserveCard;
  readonly refresh: RefreshTitleRatings;
}

export function createTrackPosterRatings(deps: TrackDependencies): TrackPosterRatings {
  const { store, epoch, clock, scheduler } = deps;
  return query => {
    const { media, card, selection } = query;
    const settled = media === null || !selectsAny(selection) || store.peek(media)?.satisfies(card, selection, clock.now()) === true;
    const refreshes = !settled && query.enrich;
    const ticket = epoch.ticket();

    return {
      refreshes,
      start(view) {
        let previous: Ratings | null = null;
        let pending = refreshes;
        let cancelDelay: Cancel | undefined;
        let cancelRefresh: Cancel | undefined;
        const draw = (ratings: Ratings) => { previous = ratings; return view.show(ratings); };
        const drawIfCurrent = (ratings: Ratings) => view.isCurrent() ? draw(ratings) : undefined;
        const tracking: Tracking = {
          get pending() { return pending; },
          redraw() { void deliver(draw, deps.show(query, previous)); },
          dispose() { cancelDelay?.(); cancelRefresh?.(); },
        };
        tracking.redraw();
        if (settled || media === null) return tracking;

        let observed: Promise<RatedTitle> | undefined;
        const read = () => observed ??= deps.observe(media, card);
        // Work from before a cache reset must neither seed the new cache nor reach the view.
        if (ticket.valid()) {
          void read().then(title => {
            if (ticket.valid()) return deliver(drawIfCurrent, pick(title.ratings, selection));
          });
        }
        if (!refreshes) return tracking;

        const refreshed = (ratings: Ratings) => { pending = false; return drawIfCurrent(ratings); };
        cancelDelay = scheduler.after(visibilityDelayMs, () => {
          if (!view.isCurrent() || !ticket.valid()) return;
          let interested = true;
          let unsubscribe: Cancel | undefined;
          cancelRefresh = () => { interested = false; unsubscribe?.(); };
          void read().then(title => {
            if (!interested || !ticket.valid()) return;
            const known = store.peek(media);
            if (known?.satisfies(card, selection, clock.now())) void deliver(refreshed, pick(known.ratings, selection));
            else unsubscribe = deps.refresh(media, ratings => refreshed(pick(ratings, selection)), title);
          });
        });
        return tracking;
      },
    };
  };
}
