import { activeTitle } from './active_title';
import type { LampaHost } from './lampa_host';

interface LampaEvent {
  type: string;
  data?: unknown;
  body?: unknown;
}

function isLampaEvent(value: unknown): value is LampaEvent {
  return typeof value === 'object' && value !== null && 'type' in value && typeof value.type === 'string';
}

function readDetailEvent(value: unknown) {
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

type EventSource = Pick<LampaHost, 'Listener'>;

export function isAppReady(event: unknown): boolean {
  return isLampaEvent(event) && event.type === 'ready';
}

// Calls back with each detail page Lampa finishes drawing.
export function followDetailPages(host: EventSource & Pick<LampaHost, 'Activity'>, onDetail: (element: HTMLElement, movie: object) => void) {
  host.Listener.follow('full', event => {
    const detail = readDetailEvent(event);
    if (detail) onDetail(detail.element, detail.movie);
  });
  const current = activeTitle(host, 'full');
  if (current) onDetail(current.body, current.title);
}

// Calls back on the next frame after Lampa starts or restores a screen.
export function followScreenChanges(host: EventSource, onChange: () => void, beforeFrame?: (type: 'start' | 'archive') => void) {
  host.Listener.follow('activity', event => {
    if (!isLampaEvent(event) || (event.type !== 'start' && event.type !== 'archive')) return;
    beforeFrame?.(event.type);
    requestAnimationFrame(onChange);
  });
}
