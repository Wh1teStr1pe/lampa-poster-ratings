import { mediaKeyFromCatalog, mediaKeyId } from '../../domain/value_objects/media_key';
import { ratingSources } from '../../domain/value_objects/rating_source';
import { ratingsFrom } from '../../domain/value_objects/ratings';
import { parseScore } from '../../domain/value_objects/score';
import type { CardRatingsInput, DisplayPreferences } from '../contracts/poster_ratings';
import type { PosterQuery } from '../dto/poster_query';

export function toPosterQuery(input: CardRatingsInput | null, preferences: DisplayPreferences, tmdbCatalogs: readonly string[]): PosterQuery {
  return {
    media: input && mediaKeyFromCatalog({ type: input.type, tmdbId: input.tmdbId, catalogId: input.catalogId, catalog: input.catalog }, tmdbCatalogs),
    card: ratingsFrom(source => parseScore(input?.[source])),
    selection: { imdb: preferences.imdb, kp: preferences.kp },
    enrich: preferences.enrich,
  };
}

// Equal signatures describe the same title, card scores and preferences.
export function querySignature(query: PosterQuery): string {
  return JSON.stringify([
    query.media && mediaKeyId(query.media),
    ...ratingSources.map(source => [query.card[source], query.selection[source]]),
    query.enrich,
  ]);
}
