// A poster card or a detail header, with the data Lampa attached to a poster.
export type Card = HTMLElement & { card_data?: unknown };

import { lampaMarkup } from '../markup/lampa_markup';

// Lampa's markup, also under the name the host modules use.
export const lampaSelectors = lampaMarkup;

// The card's ratings view while the card is connected and on the active screen.
export function activeRatingsView(card: Card, detail: boolean): HTMLElement | null {
  const activity = card.closest(lampaSelectors.activity);
  if (!card.isConnected || (activity && !activity.classList.contains(lampaSelectors.activeActivity))) return null;
  return card.querySelector<HTMLElement>(detail ? lampaSelectors.detailRatings : lampaSelectors.posterRatings);
}

// The data Lampa attached to a poster, or the movie of a detail header. Collections have none.
export function cardPayload(card: Card, detailMovie: unknown, detail: boolean): unknown {
  if (detail) return detailMovie;
  return card.matches(lampaSelectors.collection) ? null : card.card_data;
}

// The detail header of a page Lampa reports through its 'full' event.
export function detailHeader(body: HTMLElement): HTMLElement | null {
  return body.matches(lampaSelectors.detailHeader) ? body : body.querySelector<HTMLElement>(lampaSelectors.detailHeader);
}
