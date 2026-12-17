import { overlay, type CardObservation } from './card_observation';
import type { Freshness, RetryWindow } from './lifetime';
import type { Score } from './score';
import type { RatingSource } from './rating_source';
import { perSource, ratingsFrom, type PerSource, type Ratings } from './ratings';

// A transition has its own identity, even when its score returns to an older value.
// Restoring persisted card history does not count as a live transition.
export type CardChanges = PerSource<{ readonly revised: boolean }>;

export function observedChanges(changes: CardChanges, last: CardObservation | null, card: Ratings): CardChanges {
  return perSource(source => card[source] === null || card[source] === last?.[source]
    ? changes[source] : { revised: changes[source] !== null });
}

// A first observation during an outage can prove to be a repeat. Keep the
// provider candidate and the transition it started from until history is known.
export type LookupChanges = PerSource<{ readonly score: Score; readonly atStart: CardChanges[RatingSource] }>;

export function lookupChanges(previous: LookupChanges | null, lookup: Ratings,
  atStart: CardChanges, protectedCard: CardObservation | null): LookupChanges {
  return perSource(source => {
    const score = lookup[source];
    if (!score || protectedCard?.[source] != null) return previous?.[source] ?? null;
    return { score, atStart: atStart[source] };
  });
}

export interface RatingChanges {
  readonly card: CardObservation | null;
  readonly live: CardChanges;
  readonly lookup: LookupChanges | null;
  readonly freshness: Freshness;
  readonly coverage: readonly RatingSource[];
  readonly retry: RetryWindow | null;
}

export function recoverObservations(prior: Ratings, last: CardObservation | null, changes: RatingChanges) {
  const { card, lookup } = changes;
  const merged = card ? overlay(prior, last, card) : prior;
  const live = perSource(source => {
    const change = changes.live[source];
    return change?.revised || card?.[source] !== last?.[source] ? change : null;
  });
  const ratings = ratingsFrom(source => {
    const candidate = lookup?.[source];
    if (candidate && (!live[source] || live[source] === candidate.atStart)) return candidate.score;
    return (live[source]?.revised ? card?.[source] : null) ?? merged[source];
  });
  return { live, ratings };
}

// A lookup filling gaps protects the sources that were present when it began.
export function acceptedScores(lookup: Ratings, latest: CardChanges,
  atStart: CardChanges, protectedCard: CardObservation | null): Ratings {
  return ratingsFrom(source => {
    if (protectedCard?.[source] != null || (latest[source] && latest[source] !== atStart[source])) return null;
    return lookup[source];
  });
}
