import { mediaKeyFromCatalog, mediaKeyId } from '../../domain/value_objects/media_key';
import { ratingSources } from '../../domain/value_objects/rating_source';
import { pick, ratingsFrom, type Ratings } from '../../domain/value_objects/ratings';
import { parseScore } from '../../domain/value_objects/score';
import type { CardRatingsInput, DisplayPreferences } from '../contracts/poster_ratings';
import type { PosterQuery } from '../dto/poster_query';

export function toPosterQuery(input: CardRatingsInput | null, preferences: DisplayPreferences, tmdbCatalogs: readonly string[]): PosterQuery {
  return {
    media: input && mediaKeyFromCatalog(input, tmdbCatalogs),
    card: ratingsFrom(source => parseScore(input?.[source])),
    selection: { imdb: preferences.imdb, kp: preferences.kp },
    enrich: preferences.enrich,
  };
}

// A foreign catalog can supply a TMDB ID but use its own scale for the average.
export function tmdbVote(input: CardRatingsInput | null, tmdbCatalogs: readonly string[]): string | null {
  if (input?.catalog && !tmdbCatalogs.includes(input.catalog)) return null;
  return parseScore(input?.voteAverage);
}

export function inlineRatings(input: CardRatingsInput | null, query: PosterQuery, tmdbCatalogs: readonly string[]): Ratings | null {
  if (!input?.inline) return null;
  if (input.inline.owner) {
    const owner = mediaKeyFromCatalog(input.inline.owner, tmdbCatalogs);
    if (!owner || !query.media || mediaKeyId(owner) !== mediaKeyId(query.media)) return null;
  }
  return pick(ratingsFrom(source => parseScore(input.inline?.[source])), query.selection);
}

// Equal signatures describe the same title, card scores and preferences.
export function querySignature(query: PosterQuery, tmdb: string | null, inline: Ratings | null): string {
  return JSON.stringify([
    query.media && mediaKeyId(query.media),
    ...ratingSources.map(source => [query.card[source], query.selection[source]]),
    query.enrich, tmdb, inline,
  ]);
}
