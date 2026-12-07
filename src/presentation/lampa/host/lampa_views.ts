import { lampaMarkup } from '../markup/lampa_markup';

// A poster card or a detail header, with the data Lampa attached to a poster.
export type Card = HTMLElement & { card_data?: unknown };

// The card's ratings view while the card is connected and on the active screen.
export function activeRatingsView(card: Card, detail: boolean): HTMLElement | null {
  const activity = card.closest(lampaMarkup.activity);
  if (!card.isConnected || (activity && !activity.classList.contains(lampaMarkup.activeActivity))) return null;
  return card.querySelector<HTMLElement>(detail ? lampaMarkup.detailRatings : lampaMarkup.posterRatings);
}

// The data Lampa attached to a poster, or the movie of a detail header. Collections have none.
export function cardPayload(card: Card, detailMovie: unknown, detail: boolean): unknown {
  if (detail) return detailMovie;
  return card.matches(lampaMarkup.collection) ? null : card.card_data;
}

// The detail header of a page Lampa reports through its 'full' event.
export function detailHeader(body: HTMLElement): HTMLElement | null {
  return body.matches(lampaMarkup.detailHeader) ? body : body.querySelector<HTMLElement>(lampaMarkup.detailHeader);
}
