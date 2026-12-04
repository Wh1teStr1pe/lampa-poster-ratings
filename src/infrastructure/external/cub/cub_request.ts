import { RatingsSourceError } from '../../../application/ports/external/ratings_source';

// Lampa's request object, which routes through the native Android bridge.
export interface CubRequest {
  native(url: string, success: (data: unknown) => void, failure: () => void, body: null, options: {dataType: 'json'}): void;
  timeout?(ms: number): void;
  clear?(): void;
}

const hostTimeoutMs = 5000;
const deadlineMs = 6000;

// Requests JSON with the host's own timeout and an independent deadline that frees the caller
// even when the host cannot cancel the request.
export function requestJson(request: CubRequest, url: string): Promise<unknown> {
  return new Promise((resolve, reject) => {
    const fail = (error: RatingsSourceError) => { clearTimeout(timer); reject(error); };
    const timer = setTimeout(async () => {
      fail(new RatingsSourceError('timeout'));
      try { await request.clear?.(); }
      catch { /* The lookup has already failed. Host cleanup is best effort. */ }
    }, deadlineMs);
    try {
      request.timeout?.(hostTimeoutMs);
      request.native(url, raw => { clearTimeout(timer); resolve(raw); }, () => fail(new RatingsSourceError('transport')), null, { dataType: 'json' });
    } catch (error) { fail(new RatingsSourceError('transport', error)); }
  });
}
