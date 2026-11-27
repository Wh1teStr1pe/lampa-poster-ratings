import { cacheKey, emptyRatings, mediaKey, score, type Ratings } from '../../domain/value_objects/ratings';
import type { PosterRatings } from './poster_ratings';
import type { DisplayPosterRatings, DisplayRequest, DisplayedRatings } from './display_poster_ratings';

export function createDisplayPosterRatings(lookup: PosterRatings): DisplayPosterRatings {
  return {
    clear: () => lookup.clear(),
    prepare(input, options) {
      const media = input && mediaKey(input.type, input.id);
      const imdb = score(input?.imdb);
      const kp = score(input?.kp);
      const select = (cached: Ratings): DisplayedRatings => ({
        imdb: options.imdb ? imdb ?? cached.imdb : null,
        kp: options.kp ? kp ?? cached.kp : null,
      });
      const request: DisplayRequest = {
        signature: JSON.stringify([media && cacheKey(media), imdb, kp, options.imdb, options.kp, options.enrich]),
        current: () => select(media ? lookup.peek(media) : emptyRatings),
      };
      if (media && ((options.imdb && !imdb) || (options.kp && !kp))) {
        request.cached = async () => select(await lookup.cached(media));
        if (options.enrich) request.refresh = draw => lookup.refresh(media, ratings => draw(select(ratings)));
      }
      return request;
    },
  };
}
