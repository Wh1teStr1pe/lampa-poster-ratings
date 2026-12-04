// A poster card or a detail header, with the data Lampa attached to a poster.
export type Card = HTMLElement & { card_data?: unknown };

// Lampa's markup for posters and detail headers.
export const lampaSelectors = {
  poster: '.card',
  detailHeader: '.full-start-new',
  posterRatings: '.card__view',
  detailRatings: '.full-start-new__rate-line',
  detailLabels: '.full-start__pg, .full-start__status',
  collection: '.card--collection',
  activity: '.activity',
  activeActivity: 'activity--active',
} as const;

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
