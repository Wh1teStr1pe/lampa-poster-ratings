import { pick, type Ratings } from '../../domain/value_objects/ratings';
import type { PosterQuery } from '../dto/poster_query';
import type { TitleStore } from '../session/title_store';

// The ratings a view can draw at once, from memory only.
export type ShowPosterRatings = (query: PosterQuery, previous: Ratings | null) => Ratings;

export function createShowPosterRatings(store: TitleStore): ShowPosterRatings {
  return (query, previous) => {
    const title = query.media && store.peek(query.media);
    // A bound view keeps its last ratings when memory evicts its title.
    const ratings = title ? title.displayWith(query.card) : query.media ? previous ?? query.card : query.card;
    return pick(ratings, query.selection);
  };
}
