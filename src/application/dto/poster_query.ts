import { mediaKeyId, type MediaKey } from '../../domain/value_objects/media_key';
import { ratingsFrom, type Ratings } from '../../domain/value_objects/ratings';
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

// A rebind may change just the local average, layout or preferences. Replaying
// other unchanged sources would overwrite newer scores observed on another row.
export function changedObservation(query: PosterQuery, previous: PosterQuery | undefined, known: Ratings | undefined): PosterQuery {
  if (!known || !query.media || !previous?.media || mediaKeyId(query.media) !== mediaKeyId(previous.media)) return query;
  const card = ratingsFrom(source => known[source] && previous.card[source] === query.card[source] ? null : query.card[source]);
  return { ...query, card };
}
