import { lampaMarkup as lampa } from '../markup/lampa_markup';
import type { Card } from './lampa_views';

// Lampa clips the translated list at its own vertical scroll container. Expanding
// only the browser viewport cannot reveal posters behind that inner clip.
export function createCatalogWindow(document: Document, change: (card: Card) => void) {
  const observers = new WeakMap<Node, IntersectionObserver>();
  const subscriptions = new WeakMap<Card, IntersectionObserver>();
  const nearby = new WeakSet<Card>();

  function observerFor(root: Element | null) {
    const owner = root ?? document;
    let observer = observers.get(owner);
    if (!observer) {
      // A TV row is typically about two thirds of the viewport high. Keep a
      // larger lead below, and a smaller one for moving back up.
      const height = document.defaultView?.innerHeight ?? 720;
      const margin = Math.ceil(height * .75);
      observer = new IntersectionObserver((entries, source) => {
        for (const entry of entries) {
          const card = entry.target as Card;
          if (subscriptions.get(card) !== source) continue;
          if (entry.isIntersecting && card.isConnected) nearby.add(card);
          else nearby.delete(card);
          change(card);
        }
      }, { root, rootMargin: margin + 'px 100% ' + (2 * margin) + 'px 100%' });
      observers.set(owner, observer);
    }
    return observer;
  }

  function remove(card: Card) {
    subscriptions.get(card)?.unobserve(card);
    subscriptions.delete(card);
    nearby.delete(card);
  }

  return {
    add(card: Card) {
      const row = card.closest(lampa.catalogRow + ', ' + lampa.catalogGrid);
      if (!row || !card.matches(lampa.poster)) {
        remove(card);
        return false;
      }
      const observer = observerFor(row.closest(lampa.verticalScroll));
      if (subscriptions.get(card) !== observer) {
        remove(card);
        subscriptions.set(card, observer);
        observer.observe(card);
      }
      return true;
    },
    has: (card: Card) => nearby.has(card),
    redraw(preview: (card: Card) => void) {
      const match = [lampa.catalogRow, lampa.catalogGrid].map(group => group + ' ' + lampa.poster).join(',');
      document.querySelectorAll<Card>(match).forEach(preview);
    },
    remove,
  };
}
