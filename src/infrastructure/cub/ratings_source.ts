import type { RatingsSource } from '../../application/ports/ratings_source';
import { score, type Ratings } from '../../domain/value_objects/ratings';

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
        const timer = setTimeout(() => { fail(); request.clear?.(); }, 6000);
        try {
          request.timeout?.(5000);
          request.native(url, raw => {
            clearTimeout(timer);
            if (!raw || typeof raw !== 'object' || !('id' in raw) || String(raw.id) !== media.id) return fail();
            resolve({ imdb: score('imdb_rating' in raw && raw.imdb_rating), kp: score('kp_rating' in raw && raw.kp_rating) });
          }, fail, null, { dataType: 'json' });
        } catch { fail(); }
      });
    },
  };
}
