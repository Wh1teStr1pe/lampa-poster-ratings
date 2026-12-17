import { RatingsSourceError } from '../../../application/ports/external/ratings_source';
import { httpFailure } from './retry_after';
import { deadlineMs, type CubTransport } from './cub_transport';

// Lampa's request object, which routes through the native Android bridge.
export interface CubRequest {
  native(url: string, success: (data: unknown) => void, failure: (response?: unknown) => void, body: null, options: {dataType: 'json'}): void;
  timeout?(ms: number): void;
  clear?(): void | Promise<void>;
}

const hostTimeoutMs = 5000;

function nativeFailure(response: unknown) {
  try {
    if (response && typeof response === 'object' && 'status' in response && response.status === 429) {
      return httpFailure(429, () => {
        if (!('getResponseHeader' in response)) return;
        const read = response.getResponseHeader;
        if (typeof read === 'function') return Reflect.apply(read, response, ['Retry-After']);
      });
    }
  } catch { /* The host may expose a throwing status getter. */ }
  return new RatingsSourceError('transport');
}

// Native clear only removes callbacks. Keep the slot until a reply or deadline.
export function nativeTransport(create: () => CubRequest): CubTransport {
  return async (url, _onCancel, budgetMs) => {
    let request: CubRequest;
    try { request = create(); }
    catch (error) { throw new RatingsSourceError('transport', error); }
    return requestJson(request, url, budgetMs);
  };
}

// Requests JSON with the host's own timeout and an independent deadline that frees the caller
// even when the host cannot cancel the request.
function requestJson(request: CubRequest, url: string, budgetMs = deadlineMs): Promise<unknown> {
  return new Promise((resolve, reject) => {
    const fail = (error: RatingsSourceError) => { clearTimeout(timer); reject(error); };
    const timer = setTimeout(async () => {
      fail(new RatingsSourceError('timeout'));
      // Stryker disable next-line OptionalChaining: Missing clear is absorbed after the timeout has settled.
      try { await request.clear?.(); }
      catch { /* The lookup has already failed. Host cleanup is best effort. */ }
    }, budgetMs);
    function received(raw: unknown) {
      // Promise resolution assimilates thenables. A JSON response has no executable then.
      try {
        if (raw && (typeof raw === 'object' || typeof raw === 'function') && 'then' in raw) {
          return fail(new RatingsSourceError('malformed'));
        }
      } catch { return fail(new RatingsSourceError('malformed')); }
      clearTimeout(timer);
      resolve(raw);
    }
    try {
      request.timeout?.(Math.min(hostTimeoutMs, budgetMs));
      request.native(url, received, response => fail(nativeFailure(response)), null, { dataType: 'json' });
    } catch (error) { fail(new RatingsSourceError('transport', error)); }
  });
}
