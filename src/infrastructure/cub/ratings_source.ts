import type { RatingsSource } from '../../application/ports/ratings_source';
import type { Ratings } from '../../domain/value_objects/ratings';
import { parseRatingsResponse } from './ratings_response';

export interface CubRequest {
  native(url: string, success: (data: unknown) => void, failure: () => void, body: null, options: {dataType: 'json'}): void;
  timeout?(ms: number): void;
  clear?(): void;
}

// CUB adds IMDb and Kinopoisk scores to the TMDB detail query that Lampa itself sends.
// Other query shapes are usually redirected to plain TMDB, which has no such scores.
const details = 'append_to_response=content_ratings,release_dates,external_ids,keywords,alternative_titles,images';

function detailQuery(language: unknown) {
  const tmdbLanguage = typeof language === 'string' && /^[a-z]{2}(?:[-_][a-z]{2})?$/i.test(language) ? language : 'en';
  const imageLanguages = [tmdbLanguage.split(/[-_]/)[0], 'en', 'null'].filter((value, index, list) => list.indexOf(value) === index);
  return details + '&include_image_language=' + imageLanguages.join(',') + '&language=' + tmdbLanguage;
}

export function cubRatings(domain: () => string, apiKey: () => string, language: () => unknown, createRequest: () => CubRequest): RatingsSource {
  return {
    async fetch(media) {
      const host = domain();
      const key = apiKey();
      if (!/^[a-z0-9]+(?:[.-][a-z0-9]+)+$/i.test(host) || !key) throw new Error('CUB unavailable');
      const url = 'https://tmdb.' + host + '/3/' + media.type + '/' + media.id + '?api_key=' + encodeURIComponent(key) + '&' + detailQuery(language());
      const request = createRequest();
      return new Promise<Ratings>((resolve, reject) => {
        const fail = () => { clearTimeout(timer); reject(new Error('CUB lookup failed')); };
        const timer = setTimeout(async () => {
          fail();
          try { await request.clear?.(); }
          catch { /* The lookup has already failed. Host cleanup is best effort. */ }
        }, 6000);
        try {
          request.timeout?.(5000);
          request.native(url, raw => {
            clearTimeout(timer);
            const ratings = parseRatingsResponse(raw, media);
            if (ratings === null) return fail();
            resolve(ratings);
          }, fail, null, { dataType: 'json' });
        } catch { fail(); }
      });
    },
  };
}
