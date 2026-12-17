import { RatingsSourceError } from '../../../application/ports/external/ratings_source';

export class Throttled extends RatingsSourceError {
  constructor(readonly waitMs: number | undefined) { super('rate_limited'); }
}

// Retry-After is either whole seconds or an HTTP date. A browser can hide
// the header on a cross-origin response even when it exposes the status.
export function retryAfter(value: unknown, now: number): number | undefined {
  if (typeof value !== 'string') return;
  const text = value.trim();
  if (/^\d+$/.test(text)) {
    const ms = Number(text) * 1000;
    return Number.isSafeInteger(ms + now) ? ms : undefined;
  }
  const standard = /^[A-Z][a-z]{2}, \d{2} [A-Z][a-z]{2} \d{4} \d{2}:\d{2}:\d{2} GMT$/;
  const legacy = /^[A-Z][a-z]+, \d{2}-[A-Z][a-z]{2}-\d{2} \d{2}:\d{2}:\d{2} GMT$/;
  const asctime = /^[A-Z][a-z]{2} [A-Z][a-z]{2} [ \d]\d \d{2}:\d{2}:\d{2} \d{4}$/;
  if (!standard.test(text) && !legacy.test(text) && !asctime.test(text)) return;
  const time = Date.parse(asctime.test(text) ? text + ' GMT' : text);
  return Number.isFinite(time) ? Math.max(0, time - now) : undefined;
}

export function httpFailure(status: number, header: () => unknown) {
  if (status !== 429) return new RatingsSourceError('transport');
  try { return new Throttled(retryAfter(header(), Date.now())); }
  catch { return new Throttled(undefined); }
}
