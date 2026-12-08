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
      // Reading a setting may throw, and a key that is not valid text cannot be put into the URL;
      // either leaves the source not configured. Any other failure is a defect and stays one.
      let host: string, key: string, language: unknown;
      try { host = connection.domain(); key = connection.apiKey(); language = connection.language(); }
      catch (error) { throw new RatingsSourceError('not_configured', error); }
      if (!isCubHost(host) || !key) throw new RatingsSourceError('not_configured');
      let url: string;
      try { url = cubDetailUrl(host, key, media, tmdbLanguage(language)); }
      catch (error) {
        if (error instanceof URIError) throw new RatingsSourceError('not_configured', error);
        throw error;
      }
      let request: CubRequest;
      try { request = connection.createRequest(); }
      catch (error) { throw new RatingsSourceError('transport', error); }
      const decoded = decodeCubTitle(await requestJson(request, url), media);
      if (typeof decoded === 'string') throw new RatingsSourceError(decoded);
      return decoded;
    },
  };
}
