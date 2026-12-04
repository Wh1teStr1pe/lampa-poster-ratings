import type { MediaKey } from '../../domain/value_objects/media_key';
import type { Ratings } from '../../domain/value_objects/ratings';
import { selectsAny, type SourceSelection } from '../../domain/value_objects/source_selection';

// A poster or detail view asking for ratings. Shared by the show and track use cases and the facade.
export interface PosterQuery {
  // Null when the card does not identify a TMDB title.
  readonly media: MediaKey | null;
  // The normalized scores the card itself carries.
  readonly card: Ratings;
  readonly selection: SourceSelection;
  // Whether ratings may be fetched and refreshed through the ratings source.
  readonly enrich: boolean;
}

// A query names a TMDB title and enables at least one source.
export function wantsRatings(query: PosterQuery): query is PosterQuery & { readonly media: MediaKey } {
  return query.media !== null && selectsAny(query.selection);
}
