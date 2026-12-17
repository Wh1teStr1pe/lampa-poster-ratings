import type { Tracking, TrackPosterRatings } from './tracking';
import type { TrackDependencies } from './track_dependencies';
import { noRatings } from '../../../domain/value_objects/ratings';
import { changedObservation, wantsRatings, type PosterQuery } from '../../dto/poster_query';
import { sameRatings, selectSources, type TitleRatings } from '../../dto/title_ratings';
import { createInterest } from '../../session/interest';
import { deliver } from '../../session/listener_delivery';

// A poster must stay visible this long before its ratings are refreshed.
export const visibilityDelayMs = 300;

export function createTrackPosterRatings(deps: TrackDependencies): TrackPosterRatings {
  const { titles, epoch, clock, scheduler, diagnostics } = deps;

  // A view needs no work when memory already satisfies its card and selection.
  function settled(query: PosterQuery & { readonly media: NonNullable<PosterQuery['media']> }) {
    return titles.peek(query.media)?.satisfies(query.card, query.selection, clock.now(), deps.policy) === true;
  }

  return (input, previous) => {
    const known = previous && input.media ? titles.peek(input.media)?.ratings : undefined;
    const query = changedObservation(input, previous, known);
    const identified = wantsRatings(query) ? query : null;
    const recovering = !!identified && titles.needsRecovery(identified.media);
    const active = identified && (recovering || !settled(identified)) ? identified : null;
    const refreshes = active !== null && query.enrich;
    const ticket = epoch.ticket();

    return {
      preview: () => deps.show(query),
      refreshes,
      // A host update can retry storage even when the network is disabled.
      keeps: tracking => tracking.pending || !refreshes || (!!identified && settled({ ...identified, card: noRatings })),
      start(view) {
        const flow = deps.createView();
        const priority = view.priority?.bind(view);
        if (identified) diagnostics.measure?.(active ? 'trackedTitles' : 'memoryHits');
        let first = clock.now();
        flow.send(refreshes ? 'DELAY' : 'LOCAL');
        const interest = createInterest();
        interest.add(() => {
          flow.send('CLOSE');
          flow.stop();
        });
        const report = <T>(listener: (value: T) => unknown, value: T) => deliver(listener, value, diagnostics);
        let latest: TitleRatings | undefined;
        let shown: TitleRatings | undefined;
        function draw(ratings: TitleRatings) {
          if (first >= 0 && Object.values(ratings).some(Boolean)) {
            diagnostics.measure?.('firstScoreMs', clock.now() - first);
            diagnostics.measure?.('firstScoreSamples');
            first = -1;
          }
          shown = ratings;
          const result = view.show(ratings);
          if (identified && Object.values(ratings).some(Boolean)) deps.displayed?.(identified.media, priority);
          return result;
        }
        function isActive() {
          if (!ticket.valid() || !interest.active) return false;
          try {
            if (view.isCurrent()) return true;
          } catch {
            diagnostics.report({ code: 'view.failed' });
          }
          interest.cancel();
          return false;
        }
        function drawIfCurrent(ratings: TitleRatings) {
          if (!isActive()) return;
          const value = latest ?? ratings;
          if (!latest || !shown || !sameRatings(value, shown)) return draw(value);
        }
        let observed: Promise<TitleRatings> | undefined;
        function observeCurrent(target: NonNullable<typeof active>, retry = false) {
          observed = deps.observe(target.media, retry ? noRatings : target.card);
          void observed.then(ratings => (ticket.valid() ? report(drawIfCurrent, selectSources(ratings, target.selection)) : undefined));
        }
        const tracking: Tracking = {
          get pending() {
            return ticket.valid() && ['delay', 'reading', 'subscribed'].includes(flow.state());
          },
          redraw() {
            if (!ticket.valid() || !interest.active) return;
            if (observed && active && titles.needsRecovery(active.media)) observeCurrent(active, true);
            void report(draw, latest ?? deps.show(query));
          },
          dispose() {
            interest.cancel();
          },
        };
        // The title stays in memory while the view shows it.
        if (query.media && ticket.valid())
          interest.add(
            titles.hold(query.media, ratings => {
              latest = selectSources(ratings, query.selection);
              return drawIfCurrent(latest);
            })
          );
        tracking.redraw();
        // Work from before a cache reset must neither seed the new cache nor reach the view.
        if (!active || !ticket.valid()) return tracking;

        const { media, selection } = active;
        observeCurrent(active);
        if (!refreshes) return tracking;

        const refreshed = (ratings: TitleRatings) => {
          flow.send('RESULT');
          return drawIfCurrent(selectSources(ratings, selection));
        };
        const release = deps.refresh.hold?.(media);
        const endHold = release && interest.add(release);
        const refreshVisible = () => {
          if (!isActive()) return;
          flow.send('TIMER');
          // A recovery read must not restart the visibility timer.
          void observed
            ?.then(() => {
              if (!isActive()) return;
              let deferred = false;
              if (deps.covers?.(media)) {
                try {
                  deferred = priority?.() === 'background';
                } catch {
                  diagnostics.report({ code: 'view.failed' });
                }
              }
              if (settled(active) || deferred) void report(refreshed, deps.show({ ...query, card: noRatings }));
              else {
                flow.send('JOIN');
                if (flow.state() === 'subscribed') interest.add(deps.refresh(media, refreshed, priority, () => flow.send('REFUSED')));
              }
            })
            .finally(endHold);
        };
        try { interest.add(scheduler.after(visibilityDelayMs, refreshVisible)); }
        catch {
          endHold?.();
          flow.send('REFUSED');
          diagnostics.report({ code: 'ratings_lookup.failed' });
        }
        return tracking;
      },
    };
  };
}
