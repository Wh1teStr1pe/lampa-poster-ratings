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
  const canonical = httpDate(text, now);
  const time = Date.parse(canonical);
  // Date.parse alone accepts unknown weekdays and silently carries February 31 into March.
  if (!Number.isFinite(time) || new Date(time).toUTCString() !== canonical) return;
  return Math.max(0, time - now);
}

// Normalize the two obsolete HTTP formats to IMF-fixdate before the round-trip check.
function httpDate(text: string, now: number): string {
  const legacy = /^(?:Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday), (..)-(...)-(\d{2}) (.{8}) GMT$/.exec(text);
  if (legacy) {
    const [, day, month, shortYear, clock] = legacy;
    const limit = new Date(now);
    const cutoff = limit.setUTCFullYear(limit.getUTCFullYear() + 50);
    const year = Math.floor(limit.getUTCFullYear() / 100) * 100 + Number(shortYear);
    const date = (fullYear: number) => text.slice(0, 3) + ', ' + day + ' ' + month + ' ' + fullYear + ' ' + clock + ' GMT';
    return Date.parse(date(year)) > cutoff ? date(year - 100) : date(year);
  }
  // asctime pads a single-digit day with a space.
  const asctime = /^(...) (...) ( [1-9]|[1-3]\d) (.{8}) (.{4})$/.exec(text);
  if (!asctime) return text;
  const [, weekday, month, day, clock, year] = asctime;
  return weekday + ', ' + day!.replace(' ', '0') + ' ' + month + ' ' + year + ' ' + clock + ' GMT';
}

export function httpFailure(status: number, header: () => unknown) {
  if (status !== 429) return new RatingsSourceError('transport');
  try { return new Throttled(retryAfter(header(), Date.now())); }
  catch { return new Throttled(undefined); }
}
