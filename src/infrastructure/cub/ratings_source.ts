import type { RatingsSource } from '../../application/ports/ratings_source';
import type { Ratings } from '../../domain/value_objects/ratings';
import { parseRatingsResponse } from './ratings_response';

export interface CubRequest {
  native(url: string, success: (data: unknown) => void, failure: () => void, body: null, options: {dataType: 'json'}): void;
  timeout?(ms: number): void;
  clear?(): void;
}

export function cubRatings(domain: () => string, apiKey: () => string, createRequest: () => CubRequest): RatingsSource {
  return {
    async fetch(media) {
      const host = domain();
      const key = apiKey();
      if (!/^[a-z0-9]+(?:[.-][a-z0-9]+)+$/i.test(host) || !key) throw new Error('CUB unavailable');
      const url = 'https://tmdb.' + host + '/3/' + media.type + '/' + media.id + '?api_key=' + encodeURIComponent(key);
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
