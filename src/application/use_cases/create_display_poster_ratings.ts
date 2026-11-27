import { cacheKey, mediaKey, score, type Ratings } from '../../domain/value_objects/ratings';
import { notifyRatings } from './shared_rating_requests';
import type { PosterRatings } from './poster_ratings';
import type { DisplayPosterRatings, DisplayRequest, DisplayedRatings } from './display_poster_ratings';

export function createDisplayPosterRatings(lookup: PosterRatings): DisplayPosterRatings {
  let generation = 0;
  return {
    clear() { generation++; return lookup.clear(); },
    prepare(input, options) {
      const media = input && mediaKey(input.type, input.id);
      const imdb = score(input?.imdb);
      const kp = score(input?.kp);
      const direct = { imdb, kp };
      const select = (cached: Ratings): DisplayedRatings => ({
        imdb: options.imdb ? cached.imdb : null,
        kp: options.kp ? cached.kp : null,
      });
      const request: DisplayRequest = {
        signature: JSON.stringify([media && cacheKey(media), imdb, kp, options.imdb, options.kp, options.enrich]),
        current: previous => select(media ? lookup.peek(media, direct, previous) : direct),
      };
      if (media && (options.imdb || options.kp) && !lookup.fresh(media, direct, options)) {
        const version = generation;
        let pending: ReturnType<PosterRatings['cached']> | undefined;
        const read = () => pending ??= lookup.cached(media, direct);
        request.cached = async () => version === generation ? select(await read()) : select(direct);
        if (options.enrich) request.refresh = draw => {
          if (version !== generation) return () => {};
          let interested = true;
          let cancel: (() => void) | undefined;
          void read().then(observed => {
            if (!interested || version !== generation) return;
            if (lookup.fresh(media, direct, options)) void notifyRatings(draw, select(lookup.peek(media)));
            else cancel = lookup.refresh(media, ratings => draw(select(ratings)), observed);
          });
          return () => { interested = false; cancel?.(); };
        };
      }
      return request;
    },
  };
}
