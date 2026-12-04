export type MediaType = 'movie' | 'tv';

// A TMDB title. Film 42 and series 42 are different titles.
export interface MediaKey {
  readonly type: MediaType;
  readonly id: string;
}

export function parseMediaKey(type: MediaType, raw: unknown): MediaKey | null {
  if (typeof raw !== 'string' && typeof raw !== 'number') return null;
  const id = String(raw);
  return /^[1-9]\d*$/.test(id) ? { type, id } : null;
}

// A stable identity for maps and queues. Storage formats define their own keys.
export function mediaKeyId(key: MediaKey): string {
  return key.type + ':' + key.id;
}
