import { RatingsSourceError, type RatingsSource } from '../../../application/ports/external/ratings_source';
import { cubDetailUrl, isCubHost, tmdbLanguage } from './cub_detail_url';
import { requestJson, type CubRequest } from './cub_request';
import { cubSources, decodeCubTitle } from './cub_title_payload';

export type { CubRequest } from './cub_request';

// Where the CUB connection settings come from. Reading any of them may fail.
export interface CubConnection {
  domain(): string;
  apiKey(): string;
  language(): unknown;
  createRequest(): CubRequest;
}

export function cubRatings(connection: CubConnection): RatingsSource {
  return {
    provides: cubSources,
    async fetch(media) {
      let host: string;
      let key: string;
      let language: string;
      try {
        host = connection.domain();
        key = connection.apiKey();
        language = tmdbLanguage(connection.language());
      } catch (error) { throw new RatingsSourceError('not_configured', error); }
      if (!isCubHost(host) || !key) throw new RatingsSourceError('not_configured');
      let request: CubRequest;
      try { request = connection.createRequest(); }
      catch (error) { throw new RatingsSourceError('transport', error); }
      const decoded = decodeCubTitle(await requestJson(request, cubDetailUrl(host, key, media, language)), media);
      if (typeof decoded === 'string') throw new RatingsSourceError(decoded);
      return decoded;
    },
  };
}
