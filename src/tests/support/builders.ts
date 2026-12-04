import { RatedTitle, type RatedTitleState } from '../../domain/entities/rated_title';
import type { MediaKey } from '../../domain/value_objects/media_key';
import type { RatingSource } from '../../domain/value_objects/rating_source';
import { ratingsFrom, type Ratings } from '../../domain/value_objects/ratings';
import { parseScore } from '../../domain/value_objects/score';

export type RawScore = string | number | null | undefined;

export function scores(imdb: RawScore = null, kp: RawScore = null): Ratings {
  return ratingsFrom(source => parseScore(source === 'imdb' ? imdb : kp));
}

export function asRatings(raw: { imdb?: RawScore; kp?: RawScore }): Ratings {
  return scores(raw.imdb, raw.kp);
}

// The flat record shape that version 1 storage uses, convenient for assertions.
export interface FlatEntry {
  readonly imdb: string | null;
  readonly kp: string | null;
  readonly expires: number;
  readonly retryAfter?: number;
  readonly partialCard?: true;
  readonly lastCard?: { readonly imdb: string | null; readonly kp: string | null };
  // The sources the record is complete for; v1 records without it cover IMDb and Kinopoisk.
  readonly sources?: readonly RatingSource[];
}

export function stateFrom(key: MediaKey, entry: FlatEntry): RatedTitleState {
  return {
    key,
    ratings: asRatings(entry),
    freshness: { expiresAt: entry.expires },
    retry: entry.retryAfter === undefined ? null : { notBefore: entry.retryAfter },
    partialCard: entry.partialCard === true,
    lastCard: entry.lastCard ? asRatings(entry.lastCard) : null,
    coverage: entry.sources ?? ['imdb', 'kp'],
  };
}

export function titleFrom(key: MediaKey, entry: FlatEntry): RatedTitle {
  return RatedTitle.restore(stateFrom(key, entry));
}

export function flatten(title: RatedTitle): FlatEntry {
  const state = title.snapshot();
  return {
    imdb: state.ratings.imdb,
    kp: state.ratings.kp,
    expires: state.freshness.expiresAt,
    ...(state.retry && { retryAfter: state.retry.notBefore }),
    ...(state.partialCard && { partialCard: true as const }),
    ...(state.lastCard && { lastCard: { imdb: state.lastCard.imdb, kp: state.lastCard.kp } }),
    ...(state.coverage.join() !== 'imdb,kp' && { sources: state.coverage }),
  };
}
