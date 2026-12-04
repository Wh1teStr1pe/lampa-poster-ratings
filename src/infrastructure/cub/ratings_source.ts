import { RatingsSourceError, type RatingsSource } from '../../application/ports/ratings_source';
import type { Ratings } from '../../domain/value_objects/ratings';
import { decodeCubTitle } from './cub_title_payload';

export interface CubRequest {
  native(url: string, success: (data: unknown) => void, failure: () => void, body: null, options: {dataType: 'json'}): void;
  timeout?(ms: number): void;
  clear?(): void;
}

const hostTimeoutMs = 5000;
const deadlineMs = 6000;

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
      let host: string;
      let key: string;
      try { host = domain(); key = apiKey(); }
      catch (error) { throw new RatingsSourceError('not_configured', error); }
      if (!/^[a-z0-9]+(?:[.-][a-z0-9]+)+$/i.test(host) || !key) throw new RatingsSourceError('not_configured');
      let url: string;
      let request: CubRequest;
      try {
        url = 'https://tmdb.' + host + '/3/' + media.type + '/' + media.id + '?api_key=' + encodeURIComponent(key) + '&' + detailQuery(language());
        request = createRequest();
      } catch (error) { throw new RatingsSourceError('transport', error); }
      return new Promise<Ratings>((resolve, reject) => {
        const fail = (error: RatingsSourceError) => { clearTimeout(timer); reject(error); };
        const timer = setTimeout(async () => {
          fail(new RatingsSourceError('timeout'));
          try { await request.clear?.(); }
          catch { /* The lookup has already failed. Host cleanup is best effort. */ }
        }, deadlineMs);
        try {
          request.timeout?.(hostTimeoutMs);
          request.native(url, raw => {
            clearTimeout(timer);
            const decoded = decodeCubTitle(raw, media);
            if (typeof decoded === 'string') return fail(new RatingsSourceError(decoded));
            resolve(decoded);
          }, () => fail(new RatingsSourceError('transport')), null, { dataType: 'json' });
        } catch (error) { fail(new RatingsSourceError('transport', error)); }
      });
    },
  };
}
