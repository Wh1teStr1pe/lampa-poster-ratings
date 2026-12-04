import type { Card } from './observe_cards';

// Where Lampa puts ratings on a poster card and on a detail header.
export function ratingsViewSelector(detail: boolean): string {
  return detail ? '.full-start-new__rate-line' : '.card__view';
}

// The card's ratings view while the card is connected and on the active screen.
export function activeRatingsView(card: Card, detail: boolean): HTMLElement | null {
  const activity = card.closest('.activity');
  if (!card.isConnected || (activity && !activity.classList.contains('activity--active'))) return null;
  return card.querySelector<HTMLElement>(ratingsViewSelector(detail));
}

// Collections group several titles and have no ratings of their own.
export function isCollection(card: Card): boolean {
  return card.matches('.card--collection');
}

// The detail header of a page Lampa reports through its 'full' event.
export function detailHeader(body: HTMLElement): HTMLElement | null {
  return body.matches('.full-start-new') ? body : body.querySelector<HTMLElement>('.full-start-new');
}
