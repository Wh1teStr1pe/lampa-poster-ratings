import { perSource, pick, type PerSource, type Ratings } from '../../domain/value_objects/ratings';
import type { SourceSelection } from '../../domain/value_objects/source_selection';
import { ratingSources } from '../../domain/value_objects/rating_source';

// The response model of the rating use cases: one plain score string or null per source.
export type TitleRatings = PerSource<string>;

export function sameRatings(left: TitleRatings, right: TitleRatings): boolean {
  return ratingSources.every(source => left[source] === right[source]);
}

export function titleRatingsOf(ratings: Ratings): TitleRatings {
  return perSource(source => ratings[source]);
}

// The scores of the enabled sources, by the domain's selection rule.
export function selectSources(ratings: TitleRatings, selection: SourceSelection): TitleRatings {
  return pick(ratings, selection);
}
