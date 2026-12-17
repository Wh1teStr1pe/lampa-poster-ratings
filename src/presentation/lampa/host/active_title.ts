import type { LampaHost } from './lampa_host';

// Late plugin startup may miss the event that originally mounted this screen.
export function activeTitle(host: Pick<LampaHost, 'Activity'>, component: 'full' | 'torrents') {
  try {
    const current = host.Activity?.active();
    if (!current || typeof current !== 'object' || !('component' in current) || current.component !== component) return null;
    const { activity, movie, card } = current as Record<string, unknown>;
    if (!activity || typeof activity !== 'object' || !('body' in activity) || !(activity.body instanceof HTMLElement)) return null;
    const title = movie ?? card;
    return title && typeof title === 'object' ? { body: activity.body, title } : null;
  } catch { return null; }
}
