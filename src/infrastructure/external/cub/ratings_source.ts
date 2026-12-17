import { RatingsSourceError, type RatingsSource } from '../../../application/ports/external/ratings_source';
import { cubDetailUrl, isCubHost, tmdbLanguage } from './cub_detail_url';
import { nativeTransport, type CubRequest } from './cub_request';
import type { CubTransport } from './cub_transport';
import { cubSources, decodeCubTitle } from './cub_title_payload';

export type { CubRequest } from './cub_request';

// Where the CUB connection settings come from. Reading any of them may fail.
export interface CubConnection {
  domain(): string;
  apiKey(): string;
  language(): unknown;
  createRequest(): CubRequest;
}

export function cubRatings(connection: CubConnection, transport: CubTransport = nativeTransport(() => connection.createRequest())): RatingsSource {
  return {
    provides: cubSources,
    async fetch(media, onCancel) {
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
      const raw = await transport(url, onCancel);
      let decoded: ReturnType<typeof decodeCubTitle>;
      try { decoded = decodeCubTitle(raw, media); }
      catch { throw new RatingsSourceError('malformed'); }
      if (typeof decoded === 'string') throw new RatingsSourceError(decoded);
      return decoded;
    },
  };
}
