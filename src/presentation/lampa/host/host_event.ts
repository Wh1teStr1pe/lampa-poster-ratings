interface LampaEvent {
  type: string;
  data?: unknown;
  body?: unknown;
}

export function isLampaEvent(value: unknown): value is LampaEvent {
  return typeof value === 'object' && value !== null && 'type' in value && typeof value.type === 'string';
}

export function readDetailEvent(value: unknown) {
  if (!isLampaEvent(value) || value.type !== 'complite') return null;
  const { data, body } = value;
  if (!data || typeof data !== 'object' || !('movie' in data) || !data.movie || typeof data.movie !== 'object') return null;
  let element = body;
  if (!(element instanceof HTMLElement) && element && typeof element === 'object' && '0' in element) {
    element = element[0];
  }
  if (!(element instanceof HTMLElement)) return null;
  return { element, movie: data.movie };
}
