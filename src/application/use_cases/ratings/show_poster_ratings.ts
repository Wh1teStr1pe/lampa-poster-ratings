import { pick } from '../../../domain/value_objects/ratings';
import type { PosterQuery } from '../../dto/poster_query';
import { titleRatingsOf, type TitleRatings } from '../../dto/title_ratings';
import type { TitleLookup } from '../../session/title_roles';

// The ratings a view can draw at once, from memory only.
export type ShowPosterRatings = (query: PosterQuery) => TitleRatings;

export function createShowPosterRatings(titles: TitleLookup): ShowPosterRatings {
  return query => {
    const title = query.media && titles.peek(query.media);
    return titleRatingsOf(pick(title ? title.withCard(query.card) : query.card, query.selection));
  };
}
