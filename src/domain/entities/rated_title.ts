import { blocks, isFresh, never, type Freshness, type RetryWindow } from '../value_objects/lifetime';
import type { MediaKey } from '../value_objects/media_key';
import { hasSelected, isComplete, isEmpty, noRatings, type Ratings } from '../value_objects/ratings';
import type { RatingsPolicy } from '../value_objects/ratings_policy';
import type { SourceSelection } from '../value_objects/source_selection';
import { cardSeedFreshness, failedLookupRetry, lookupFreshness } from '../services/lifetime_policy';
import { hasNewCardScore, mergeLookup, overlayCard, rememberCard } from '../services/ratings_merge';

export interface RatedTitleState {
  readonly key: MediaKey;
  readonly ratings: Ratings;
  readonly freshness: Freshness;
  readonly retry: RetryWindow | null;
  // Scores came from a card that lacked a source; a lookup may fill the gap at once.
  readonly partialCard: boolean;
  readonly lastCard: Ratings | null;
}

// What a lookup needs to know about the title at the moment it started.
export interface LookupBaseline {
  readonly card: Ratings | null;
  readonly partialCard: boolean;
  readonly freshness: Freshness;
}

export type LookupVerdict = 'backoff' | 'fresh' | 'due';

// The plugin's knowledge about the ratings of one TMDB title. Transitions return a new title.
export class RatedTitle {
  private constructor(private readonly state: RatedTitleState) {}

  static unseen(key: MediaKey): RatedTitle {
    return new RatedTitle({ key, ratings: noRatings, freshness: never, retry: null, partialCard: false, lastCard: null });
  }

  static restore(state: RatedTitleState): RatedTitle {
    return new RatedTitle(state);
  }

  get key(): MediaKey { return this.state.key; }
  get ratings(): Ratings { return this.state.ratings; }

  snapshot(): RatedTitleState {
    return this.state;
  }

  // The scores to show for a card, letting a new card score replace a known one.
  displayWith(card: Ratings): Ratings {
    return overlayCard(this.state.ratings, this.state.lastCard, card);
  }

  hasNewCard(card: Ratings): boolean {
    return hasNewCardScore(this.state.lastCard, card);
  }

  // Whether a lookup should run now.
  lookupVerdict(now: number): LookupVerdict {
    if (blocks(this.state.retry, now)) return 'backoff';
    return !this.state.partialCard && isFresh(this.state.freshness, now) ? 'fresh' : 'due';
  }

  // Whether a view of this card can skip loading and refreshing.
  satisfies(card: Ratings, selection: SourceSelection, now: number): boolean {
    if (!isFresh(this.state.freshness, now) || this.hasNewCard(card)) return false;
    return !this.state.partialCard || hasSelected(this.state.ratings, selection);
  }

  beginLookup(): LookupBaseline {
    return { card: this.state.lastCard, partialCard: this.state.partialCard, freshness: this.state.freshness };
  }

  observeCard(card: Ratings, now: number, policy: RatingsPolicy): RatedTitle {
    if (!this.hasNewCard(card)) return this;
    const ratings = this.displayWith(card);
    // The first scores of a title seed it. A later card never postpones a scheduled lookup.
    const firstScores = this.state.freshness.expiresAt === never.expiresAt && isEmpty(this.state.ratings);
    return new RatedTitle({
      ...this.state,
      ratings,
      lastCard: rememberCard(this.state.lastCard, card),
      freshness: firstScores ? cardSeedFreshness(policy, now) : this.state.freshness,
      partialCard: (firstScores || this.state.partialCard) && !isComplete(ratings),
    });
  }

  completeLookup(lookup: Ratings, baseline: LookupBaseline, now: number, policy: RatingsPolicy): RatedTitle {
    return new RatedTitle({
      key: this.state.key,
      ratings: mergeLookup({
        latest: this.state.ratings,
        latestCard: this.state.lastCard,
        baselineCard: baseline.card,
        fillingMissing: baseline.partialCard && isFresh(baseline.freshness, now),
        lookup,
      }),
      freshness: lookupFreshness(policy, lookup, now),
      retry: null,
      partialCard: false,
      lastCard: this.state.lastCard,
    });
  }

  // A failed lookup keeps every known score and its freshness, and waits before the next one.
  failLookup(now: number, policy: RatingsPolicy): RatedTitle {
    return new RatedTitle({ ...this.state, retry: failedLookupRetry(policy, now) });
  }
}
