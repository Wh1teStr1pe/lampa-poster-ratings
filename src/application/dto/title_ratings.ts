import { ratingSources, type RatingSource } from '../../domain/value_objects/rating_source';
import type { Ratings } from '../../domain/value_objects/ratings';
import type { SourceSelection } from '../../domain/value_objects/source_selection';

// The response model of the rating use cases: one plain score string or null per source.
export type TitleRatings = { readonly [source in RatingSource]: string | null };

export function titleRatingsOf(ratings: Ratings, selection?: SourceSelection): TitleRatings {
  return Object.fromEntries(ratingSources.map(source =>
    [source, !selection || selection[source] ? ratings[source] : null])) as TitleRatings;
}

export function selectSources(ratings: TitleRatings, selection: SourceSelection): TitleRatings {
  return Object.fromEntries(ratingSources.map(source => [source, selection[source] ? ratings[source] : null])) as TitleRatings;
}
