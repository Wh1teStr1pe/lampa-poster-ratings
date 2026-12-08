import { noRatings } from '../../../domain/value_objects/ratings';
import type { RatingsPolicy } from '../../../domain/value_objects/ratings_policy';
import { wantsRatings, type PosterQuery } from '../../dto/poster_query';
import { selectSources, type TitleRatings } from '../../dto/title_ratings';
import type { Clock } from '../../ports/system/clock';
import type { Diagnostics } from '../../ports/system/diagnostics';
import type { Scheduler } from '../../ports/system/scheduler';
import type { EpochTickets } from '../../session/cache_epoch';
import { createInterest } from '../../session/interest';
import { deliver } from '../../session/listener_delivery';
import type { TitleHolds, TitleLookup } from '../../session/title_store';
import type { ObserveCard } from './observe_card';
import type { RefreshTitleRatings } from './refresh_title_ratings';
import type { ShowPosterRatings } from './show_poster_ratings';

// A poster must stay visible this long before its ratings are refreshed.
export const visibilityDelayMs = 300;

// The output boundary of this use case, implemented by a view.
export interface RatingsView {
  // A returned promise is awaited; a failed drawing is reported and isolated.
  show(ratings: TitleRatings): unknown;
  // Whether the view still shows this query. The view may rebind itself when it does not.
  isCurrent(): boolean;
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
  readonly refreshes: boolean;
  // Whether an existing tracking of the same query and view can go on instead of starting again.
  keeps(tracking: PendingTracking): boolean;
  start(view: RatingsView): Tracking;
}

// Keeps one view's ratings current: memory first, then the stored title, then a delayed refresh.
export type TrackPosterRatings = (query: PosterQuery) => TrackPlan;

export interface TrackDependencies {
  readonly titles: TitleLookup & TitleHolds;
  readonly epoch: EpochTickets;
  readonly clock: Clock;
  readonly policy: RatingsPolicy;
  readonly scheduler: Scheduler;
  readonly diagnostics: Diagnostics;
  readonly show: ShowPosterRatings;
  readonly observe: ObserveCard;
  readonly refresh: RefreshTitleRatings;
}

export function createTrackPosterRatings(deps: TrackDependencies): TrackPosterRatings {
  const { titles, epoch, clock, scheduler, diagnostics } = deps;

  // A view needs no work when memory already satisfies its card and selection.
  function settled(query: PosterQuery & { readonly media: NonNullable<PosterQuery['media']> }) {
    return titles.peek(query.media)?.satisfies(query.card, query.selection, clock.now(), deps.policy) === true;
  }

  return query => {
    const active = wantsRatings(query) && !settled(query) ? query : null;
    const refreshes = active !== null && query.enrich;
    const ticket = epoch.ticket();

    return {
      refreshes,
      // A refresh that is still pending goes on; without one, only a plan with no refresh may keep it.
      keeps: tracking => tracking.pending || !refreshes,
      start(view) {
        let pending = refreshes;
        const interest = createInterest();
        const report = <T>(listener: (value: T) => unknown, value: T) => deliver(listener, value, diagnostics);
        const drawIfCurrent = (ratings: TitleRatings) => view.isCurrent() ? view.show(ratings) : undefined;
        const tracking: Tracking = {
          get pending() { return pending; },
          redraw() { void report(ratings => view.show(ratings), deps.show(query)); },
          dispose() { interest.cancel(); },
        };
        // The title stays in memory while the view shows it.
        if (query.media) interest.add(titles.hold(query.media));
        tracking.redraw();
        // Work from before a cache reset must neither seed the new cache nor reach the view.
        if (!active || !ticket.valid()) return tracking;

        const { media, card, selection } = active;
        let observed: Promise<TitleRatings> | undefined;
        const read = () => observed ??= deps.observe(media, card);
        void read().then(ratings => ticket.valid() ? report(drawIfCurrent, selectSources(ratings, selection)) : undefined);
        if (!refreshes) return tracking;

        const refreshed = (ratings: TitleRatings) => { pending = false; return drawIfCurrent(selectSources(ratings, selection)); };
        interest.add(scheduler.after(visibilityDelayMs, () => {
          if (!view.isCurrent()) return;
          // read() reuses the first observation, so a reset is checked once it settles.
          void read().then(() => {
            if (!interest.active || !ticket.valid()) return;
            if (settled(active)) void report(refreshed, deps.show({ ...query, card: noRatings }));
            else interest.add(deps.refresh(media, refreshed));
          });
        }));
        return tracking;
      },
    };
  };
}
