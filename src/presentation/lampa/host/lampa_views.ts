import type { LampaHost } from './lampa_host';
import { activeTitle } from './active_title';
import { readCard } from './read_card';
import { lampaMarkup } from '../markup/lampa_markup';

export function isFeedItem(card: HTMLElement) {
  return card.matches(lampaMarkup.feedItem);
}

// A poster card or a detail header, with the data Lampa attached to a poster.
export type Card = HTMLElement & { card_data?: unknown };

// The card's ratings view while the card is connected and on the active screen.
export function activeRatingsView(card: Card, detail: boolean): HTMLElement | null {
  const activity = card.closest(lampaMarkup.activity);
  if (!card.isConnected || (activity && !activity.classList.contains(lampaMarkup.activeActivity))) return null;
  if (isTorrentHeader(card)) return card;
  if (isFeedItem(card)) return card.querySelector<HTMLElement>(lampaMarkup.feedHeader);
  return card.querySelector<HTMLElement>(detail ? lampaMarkup.detailRatings : lampaMarkup.posterRatings);
}

// Lampa uses this counter instead of the average in its native vote slot.
export function hasPosterCount(card: Card) {
  const data = card.card_data;
  if (!data || typeof data !== 'object' || !('cub_hundred_fire' in data)) return false;
  const raw = data.cub_hundred_fire;
  const count = typeof raw === 'string' ? Number(raw) : raw;
  return typeof count === 'number' && Number.isSafeInteger(count) && count > 0;
}

// Collections can reuse a poster element but have no title ratings.
export function readPosterCard(card: Card) {
  return card.matches(lampaMarkup.collection) ? null : readCard(card.card_data);
}

// The detail header of a page Lampa reports through its 'full' event.
export function detailHeader(body: HTMLElement): HTMLElement | null {
  return body.matches(lampaMarkup.detailHeader) ? body : body.querySelector<HTMLElement>(lampaMarkup.detailHeader);
}

export function isTorrentHeader(card: Card) {
  return card.matches(lampaMarkup.torrentHeader);
}

// Explorer markup is shared by other screens. Only the owning activity identifies a title.
export function readTorrentCard(header: HTMLElement, host: Pick<LampaHost, 'Activity'>) {
  const page = activeTitle(host, 'torrents');
  return page && page.body === header.closest(lampaMarkup.activityBody) ? readCard(page.title) : null;
}
