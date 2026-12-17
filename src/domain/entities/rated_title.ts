import {
  acceptedScores, lookupChanges, observedChanges, recoverObservations,
  type CardChanges, type LookupChanges, type RatingChanges,
} from '../value_objects/rating_changes';
import { hasNewScore, overlay, remember, type CardObservation } from '../value_objects/card_observation';
import { blocks, isFresh, isNever, never, type Freshness, type RetryWindow } from '../value_objects/lifetime';
import type { MediaKey } from '../value_objects/media_key';
import type { RatingSource } from '../value_objects/rating_source';
import { hasSelected, isEmpty, noRatings, perSource, ratingsFrom, type Ratings } from '../value_objects/ratings';
import { cardSeedFreshness, covers, failedLookupRetry, isCompleteFor, lookupFreshness, type RatingsPolicy } from '../value_objects/ratings_policy';
import type { SourceSelection } from '../value_objects/source_selection';

export interface RatedTitleState {
  readonly key: MediaKey;
  readonly ratings: Ratings;
  readonly freshness: Freshness;
  readonly retry: RetryWindow | null;
  // Scores came from a card that lacked a source a lookup can supply; a lookup may fill the gap at once.
  readonly partialCard: boolean;
  readonly lastCard: CardObservation | null;
  // The sources the freshness was established for. A provider that supplies more makes the title due.
  readonly coverage: readonly RatingSource[];
}

// What a lookup needs to know about the title at the moment it started.
export interface LookupBaseline {
  readonly live: CardChanges;
  readonly card: CardObservation | null;
  readonly partialCard: boolean;
  readonly freshness: Freshness;
}

export type LookupVerdict = 'backoff' | 'fresh' | 'due';

// What a reader may ask a title. Only the title store hands out titles that can change.
export type RatedTitleView = Pick<RatedTitle, 'key' | 'ratings' | 'withCard' | 'lookupVerdict' | 'satisfies'>;

// The plugin's knowledge about the ratings of one TMDB title. Its transitions change the title itself;
// each replaces the whole state at once, so a snapshot never changes afterwards.
export class RatedTitle {
  private live: CardChanges = perSource(() => null);
  private lookupScores: LookupChanges | null = null;
  private constructor(private state: RatedTitleState) {}

  static unseen(key: MediaKey): RatedTitle {
    return new RatedTitle({ key, ratings: noRatings, freshness: never, retry: null, partialCard: false, lastCard: null, coverage: [] });
  }

  static restore(state: RatedTitleState): RatedTitle {
    return new RatedTitle(state);
  }

  get key(): MediaKey { return this.state.key; }
  get ratings(): Ratings { return this.state.ratings; }

  snapshot(): RatedTitleState {
    return this.state;
  }

  // The scores for a card, letting a new card score replace a known one.
  withCard(card: Ratings): Ratings {
    return overlay(this.state.ratings, this.state.lastCard, card);
  }

  // Current for the sources the policy expects.
  private isCurrent(now: number, policy: RatingsPolicy): boolean {
    return isFresh(this.state.freshness, now) && covers(policy, this.state.coverage);
  }

  // Whether a lookup should run now.
  lookupVerdict(now: number, policy: RatingsPolicy): LookupVerdict {
    if (blocks(this.state.retry, now)) return 'backoff';
    return !this.state.partialCard && this.isCurrent(now, policy) ? 'fresh' : 'due';
  }

  // Whether a view of this card can skip loading and refreshing.
  satisfies(card: Ratings, selection: SourceSelection, now: number, policy: RatingsPolicy): boolean {
    if (!this.isCurrent(now, policy) || hasNewScore(this.state.lastCard, card)) return false;
    return !this.state.partialCard || hasSelected(this.state.ratings, selection);
  }

  beginLookup(): LookupBaseline {
    return { live: this.live, card: this.state.lastCard, partialCard: this.state.partialCard, freshness: this.state.freshness };
  }

  // Records the scores a card shows. Returns whether the title changed.
  observeCard(card: Ratings, now: number, policy: RatingsPolicy): boolean {
    if (!hasNewScore(this.state.lastCard, card)) return false;
    const ratings = this.withCard(card);
    this.live = observedChanges(this.live, this.state.lastCard, card);
    // The first scores of a title seed it. A later card never postpones a scheduled lookup.
    const firstScores = isNever(this.state.freshness) && isEmpty(this.state.ratings);
    this.state = {
      ...this.state,
      ratings,
      lastCard: remember(this.state.lastCard, card),
      freshness: firstScores ? cardSeedFreshness(policy, now) : this.state.freshness,
      coverage: firstScores ? policy.completeWith : this.state.coverage,
      partialCard: (firstScores || this.state.partialCard) && !isCompleteFor(policy, ratings),
    };
    return true;
  }

  // A card score observed while the lookup was in flight wins. An omitted lookup score
  // is unknown, so it never erases a known score.
  completeLookup(lookup: Ratings, baseline: LookupBaseline, now: number, policy: RatingsPolicy): void {
    const fillingMissing = baseline.partialCard && isFresh(baseline.freshness, now);
    const { ratings: latest, lastCard } = this.state;
    const protectedCard = fillingMissing ? baseline.card : null;
    const accepted = acceptedScores(lookup, this.live, baseline.live, protectedCard);
    this.state = {
      key: this.state.key,
      ratings: ratingsFrom(source => accepted[source] ?? latest[source] ?? lastCard?.[source] ?? null),
      freshness: lookupFreshness(policy, lookup, now),
      retry: null,
      partialCard: false,
      lastCard,
      coverage: policy.completeWith,
    };
    this.lookupScores = lookupChanges(this.lookupScores, lookup, baseline.live, protectedCard);
  }

  changes(): RatingChanges | null {
    const { lastCard, freshness, coverage, retry } = this.state;
    if (!lastCard && !this.lookupScores && !retry) return null;
    return { live: this.live, card: lastCard, lookup: this.lookupScores, freshness, coverage, retry };
  }

  // A repeated card must not roll back a previously refreshed score or extend its deadline.
  reconcile(changes: RatingChanges): void {
    const prior = this.state;
    const { card, lookup } = changes;
    const { live, ratings } = recoverObservations(prior.ratings, prior.lastCard, changes);
    this.live = live;
    const seed = isNever(prior.freshness) && isEmpty(prior.ratings) && !!card;
    const coverage = lookup || seed ? changes.coverage : prior.coverage;
    this.state = {
      ...prior, ratings, coverage,
      freshness: lookup || seed ? changes.freshness : prior.freshness,
      retry: lookup ? changes.retry : changes.retry ?? prior.retry,
      lastCard: card ? remember(prior.lastCard, card) : prior.lastCard,
      partialCard: !lookup && (seed || prior.partialCard) && coverage.some(source => ratings[source] === null),
    };
  }

  // A failed lookup keeps every known score and its freshness, and waits before the next one.
  failLookup(now: number, policy: RatingsPolicy): void {
    this.state = { ...this.state, retry: failedLookupRetry(policy, now) };
  }
}
