import { resolveMediaKey } from '../../domain/services/catalog_identity';
import { mediaKeyId } from '../../domain/value_objects/media_key';
import { ratingsFrom } from '../../domain/value_objects/ratings';
import { parseScore } from '../../domain/value_objects/score';
import type { CardRatingsInput, DisplayPreferences } from '../contracts/poster_ratings';
import type { PosterQuery } from '../dto/poster_query';

export function toPosterQuery(input: CardRatingsInput | null, preferences: DisplayPreferences): PosterQuery {
  return {
    media: input && resolveMediaKey({ type: input.type, tmdbId: input.tmdbId, catalogId: input.catalogId, catalog: input.catalog }),
    card: ratingsFrom(source => parseScore(input?.[source])),
    selection: { imdb: preferences.imdb, kp: preferences.kp },
    enrich: preferences.enrich,
  };
}

// Equal signatures describe the same title, card scores and preferences.
export function querySignature(query: PosterQuery): string {
  return JSON.stringify([query.media && mediaKeyId(query.media), query.card.imdb, query.card.kp,
    query.selection.imdb, query.selection.kp, query.enrich]);
}
