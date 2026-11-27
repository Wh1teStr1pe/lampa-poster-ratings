export interface Ratings {
  readonly imdb: string | null;
  readonly kp: string | null;
}

export const emptyRatings: Ratings = { imdb: null, kp: null };

export function score(raw: unknown): string | null {
  if (typeof raw !== 'number' && typeof raw !== 'string') return null;
  const text = String(raw).trim().replace(',', '.');
  if (!/^\d+(?:\.\d+)?$/.test(text)) return null;
  const value = Number(text);
  return value >= 1 && value <= 10 ? value.toFixed(1) : null;
}

export interface MediaKey {
  readonly type: 'movie' | 'tv';
  readonly id: string;
}

export function mediaKey(type: MediaKey['type'], raw: unknown): MediaKey | null {
  if (typeof raw !== 'string' && typeof raw !== 'number') return null;
  const id = String(raw);
  return /^[1-9]\d*$/.test(id) ? { type, id } : null;
}

export function cacheKey(media: MediaKey): string {
  return media.type + ':' + media.id;
}
