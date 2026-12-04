import type { MediaKey } from '../../../domain/value_objects/media_key';
import { noRatings } from '../../../domain/value_objects/ratings';
import type { RatingsPolicy } from '../../../domain/value_objects/ratings_policy';
import { selectsAny } from '../../../domain/value_objects/source_selection';
import type { PosterQuery } from '../../dto/poster_query';
import { selectSources, type TitleRatings } from '../../dto/title_ratings';
import type { Cancel } from '../../ports/system/cancel';
import type { Clock } from '../../ports/system/clock';
import type { Scheduler } from '../../ports/system/scheduler';
import type { EpochTickets } from '../../session/cache_epoch';
import { deliver } from '../../session/listener_delivery';
import type { TitleHolds, TitleLookup } from '../../session/title_store';
import type { ObserveCard } from './observe_card';
import type { RefreshTitleRatings } from './refresh_title_ratings';
import type { ShowPosterRatings } from './show_poster_ratings';

// A poster must stay visible this long before its ratings are refreshed.
export const visibilityDelayMs = 300;

// The output boundary of this use case, implemented by a view.
export interface RatingsView {
  // A returned promise is awaited; a rejected drawing is isolated like a thrown one.
  show(ratings: TitleRatings): unknown;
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
  readonly titles: TitleLookup & TitleHolds;
  readonly epoch: EpochTickets;
  readonly clock: Clock;
  readonly policy: RatingsPolicy;
  readonly scheduler: Scheduler;
  readonly show: ShowPosterRatings;
  readonly observe: ObserveCard;
  readonly refresh: RefreshTitleRatings;
}

// Cancellable steps of one view; cancelling stops every step started so far.
function createInterest() {
  const stops: Cancel[] = [];
  let active = true;
  return {
    get active() { return active; },
    add(stop: Cancel) { if (active) stops.push(stop); else stop(); },
    cancel() { active = false; stops.splice(0).forEach(stop => stop()); },
  };
}

export function createTrackPosterRatings(deps: TrackDependencies): TrackPosterRatings {
  const { titles, epoch, clock, scheduler } = deps;

  // A view needs no work when memory already satisfies its card and selection.
  function settled(query: PosterQuery, media: MediaKey) {
    return titles.peek(media)?.satisfies(query.card, query.selection, clock.now(), deps.policy) === true;
  }

  return query => {
    const { media, card, selection } = query;
    const idle = media === null || !selectsAny(selection) || settled(query, media);
    const refreshes = !idle && query.enrich;
    const ticket = epoch.ticket();

    return {
      refreshes,
      start(view) {
        let pending = refreshes;
        const interest = createInterest();
        const drawIfCurrent = (ratings: TitleRatings) => view.isCurrent() ? view.show(ratings) : undefined;
        const tracking: Tracking = {
          get pending() { return pending; },
          redraw() { void deliver(ratings => view.show(ratings), deps.show(query)); },
          dispose() { interest.cancel(); },
        };
        // The title stays in memory while the view shows it.
        if (media) interest.add(titles.hold(media));
        tracking.redraw();
        // Work from before a cache reset must neither seed the new cache nor reach the view.
        if (idle || media === null || !ticket.valid()) return tracking;

        let observed: Promise<TitleRatings> | undefined;
        const read = () => observed ??= deps.observe(media, card);
        void read().then(ratings => ticket.valid() ? deliver(drawIfCurrent, selectSources(ratings, selection)) : undefined);
        if (!refreshes) return tracking;

        const refreshed = (ratings: TitleRatings) => { pending = false; return drawIfCurrent(selectSources(ratings, selection)); };
        interest.add(scheduler.after(visibilityDelayMs, () => {
          if (!view.isCurrent() || !ticket.valid()) return;
          void read().then(() => {
            if (!interest.active || !ticket.valid()) return;
            if (settled(query, media)) void deliver(refreshed, deps.show({ ...query, card: noRatings }));
            else interest.add(deps.refresh(media, refreshed));
          });
        }));
        return tracking;
      },
    };
  };
}
