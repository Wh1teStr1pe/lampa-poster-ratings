import { bindCancellation } from './cancellation';
import { RatingsSourceError, type RegisterCancellation } from '../../../application/ports/external/ratings_source';
import { httpFailure } from './retry_after';
import { deadlineMs, DirectUnavailable, type CubTransport } from './cub_transport';

type Browser = { fetch: typeof fetch; AbortController: typeof AbortController; Request: typeof Request };

function checkAbort(error: unknown) {
  if (error instanceof Error && error.name === 'AbortError') throw new RatingsSourceError('cancelled');
}

function interrupt(controller: AbortController) {
  try { controller.abort(); } catch { /* Cleanup must preserve the original failure. */ }
}

async function read(browser: Browser, url: string, controller: AbortController): Promise<unknown> {
  let response: Response;
  try {
    response = await browser.fetch(url, { signal: controller.signal, credentials: 'omit', cache: 'no-store', referrerPolicy: 'no-referrer' });
  } catch (error) {
    checkAbort(error);
    // The URL contains an API key. Never send browser error text to diagnostics.
    throw new DirectUnavailable();
  }
  if (!response.ok) {
    // Headers can arrive while a large error body is still downloading.
    const error = httpFailure(response.status, () => response.headers.get('Retry-After'));
    interrupt(controller);
    throw error;
  }
  try { return await response.json(); }
  catch (error) {
    checkAbort(error);
    throw new RatingsSourceError('malformed');
  }
}

function cancellableRead(browser: Browser, url: string, onCancel?: RegisterCancellation): Promise<unknown> {
  return new Promise((resolve, reject) => {
    let controller: AbortController;
    try { controller = new browser.AbortController(); }
    catch { reject(new DirectUnavailable()); return; }
    let finished = false;
    const binding = bindCancellation(onCancel, () => stop('cancelled'));
    function finish() {
      if (finished) return false;
      finished = true;
      clearTimeout(timer);
      binding.release();
      return true;
    }
    function stop(kind: 'timeout' | 'cancelled') {
      if (!finish()) return;
      reject(new RatingsSourceError(kind));
      interrupt(controller);
    }
    const timer = setTimeout(() => stop('timeout'), deadlineMs);
    try { binding.attach(); } catch { stop('cancelled'); }
    if (finished) return;
    void read(browser, url, controller).then(
      result => { if (finish()) resolve(result); },
      error => { if (finish()) reject(error); },
    );
  });
}

export function fetchTransport(browser: Browser): CubTransport | undefined {
  try {
    if (typeof browser.fetch !== 'function' || typeof browser.AbortController !== 'function' ||
        typeof browser.AbortController.prototype.abort !== 'function' || !('signal' in browser.Request.prototype)) return;
    return (url, onCancel) => cancellableRead(browser, url, onCancel);
  } catch
  // Stryker disable next-line BlockStatement: Empty catch and explicit return both yield undefined at function end.
  { return; }
}
