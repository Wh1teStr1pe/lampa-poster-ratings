import type { RatedTitle } from '../../../domain/entities/rated_title';
import type { MediaKey } from '../../../domain/value_objects/media_key';
import { isEmpty, type Ratings } from '../../../domain/value_objects/ratings';
import type { RatingsPolicy } from '../../../domain/value_objects/ratings_policy';
import { titleRatingsOf, type TitleRatings } from '../../dto/title_ratings';
import type { Cancel } from '../../ports/system/cancel';
import type { Clock } from '../../ports/system/clock';
import type { Diagnostics } from '../../ports/system/diagnostics';
import { diagnosticFor } from '../../session/diagnostic_events';
import type { LookupPriority } from '../../session/lookup_priority';
import { RatingsSourceError, type RatingsSource, type RegisterCancellation } from '../../ports/external/ratings_source';
import type { EpochTickets } from '../../session/cache_epoch';
import type { JoinRunning, RefreshSubscriptions } from '../../session/refresh_queue';
import type { TitleRecords } from '../../session/title_roles';

// The output boundary of a refresh: receives the title's ratings once the lookup settles.
export type RefreshOutput = (ratings: TitleRatings) => unknown;

// Looks a title up when its ratings are due, and delivers the resulting ratings.
export interface RefreshTitleRatings {
  (media: MediaKey, output: RefreshOutput, priority?: LookupPriority, failed?: () => void): Cancel;
  readonly joinRunning?: JoinRunning<TitleRatings>;
  hold?(media: MediaKey): Cancel;
}

// Waiting consumers must release their wait on refusal. Only the view holds
// a delayed interest and only a replacement list joins before its first read.
type WaitingRefresh = (media: MediaKey, output: RefreshOutput, priority: LookupPriority | undefined, failed: () => void) => Cancel;
export type ViewRefresh = WaitingRefresh & Pick<RefreshTitleRatings, 'hold'>;
export type ListRefresh = WaitingRefresh & Pick<RefreshTitleRatings, 'joinRunning'>;

export interface RefreshDependencies {
  readonly titles: TitleRecords;
  readonly queue: RefreshSubscriptions<TitleRatings>;
  readonly source: RatingsSource;
  readonly epoch: EpochTickets;
  readonly clock: Clock;
  readonly policy: RatingsPolicy;
  readonly diagnostics: Diagnostics;
}

export function createRefreshTitleRatings(deps: RefreshDependencies): RefreshTitleRatings {
  const { titles, source, epoch, clock, policy, diagnostics } = deps;

  // Records a failure: the title keeps its scores and waits before the next lookup.
  function fail(title: RatedTitle, code: string, error: unknown): TitleRatings {
    diagnostics.report(diagnosticFor(error, code));
    title.failLookup(clock.now(), policy);
    titles.save(title);
    return titleRatingsOf(title.ratings);
  }

  async function lookup(media: MediaKey, interested: () => boolean, onCancel?: RegisterCancellation): Promise<TitleRatings> {
    const ticket = epoch.ticket();
    const known = titles.current(media) ?? await titles.acquire(media);
    if (!ticket.valid() || known.lookupVerdict(clock.now(), policy) !== 'due' || !interested()) return titleRatingsOf(known.ratings);
    const baseline = known.beginLookup();
    let cancelled = false;
    const register: RegisterCancellation | undefined = onCancel && (stop => onCancel(() => {
      cancelled = true;
      diagnostics.measure?.('cancelled');
      stop();
    }));
    let fetched: { readonly scores: Ratings } | { readonly error: unknown };
    try { fetched = { scores: await source.fetch(media, register) }; }
    catch (error) { fetched = { error }; }
    // A cancelled or pre-reset lookup cannot change the title, even when a
    // provider ignores cancellation and eventually returns a valid response.
    if (cancelled || !ticket.valid()) return titleRatingsOf(known.ratings);
    // A card observed while the lookup was in flight is part of the latest title.
    const title = titles.current(media) ?? known;
    if ('error' in fetched) {
      const error = fetched.error;
      if (error instanceof RatingsSourceError && (error.kind === 'cancelled' || error.kind === 'rate_limited')) return titleRatingsOf(title.ratings);
      // A host request can outlive every subscriber. Keep diagnostics without
      // turning navigation into a five-minute penalty for the next viewer.
      if (!interested()) {
        diagnostics.report(diagnosticFor(error, 'ratings_source.failed'));
        return titleRatingsOf(title.ratings);
      }
      return fail(title, 'ratings_source.failed', error);
    }
    try {
      diagnostics.measure?.(isEmpty(fetched.scores) ? 'emptyResponses' : 'withScores');
      title.completeLookup(fetched.scores, baseline, clock.now(), policy);
    } catch (error) {
      // A defect rather than a source failure; it still backs off so it cannot repeat on every view.
      return fail(title, 'ratings_lookup.failed', error);
    }
    titles.save(title);
    return titleRatingsOf(title.ratings);
  }

  const refresh: RefreshTitleRatings = (media, output, priority, failed) => {
    const queued = clock.now();
    return deps.queue.subscribe(media, output, (interested, onCancel) => {
      diagnostics.measure?.('queueMs', clock.now() - queued);
      diagnostics.measure?.('queueSamples');
      return lookup(media, interested, onCancel);
    }, priority, failed);
  };
  return Object.assign(refresh, {
    joinRunning: deps.queue.joinRunning?.bind(deps.queue),
    hold: deps.queue.hold?.bind(deps.queue),
  });
}
