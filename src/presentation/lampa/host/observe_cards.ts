import { lampaSelectors as lampa, type Card } from './lampa_views';

export type { Card } from './lampa_views';
const owners = lampa.poster + ', ' + lampa.detailHeader;
const addedElements = [owners, lampa.posterRatings, lampa.detailRatings, lampa.detailLabels].join(', ');
const ratingViews = lampa.posterRatings + ', ' + lampa.detailRatings;

// `ownedSelector` matches the elements the plugin draws, so their removal triggers a redraw.
export function observeCards(document: Document, update: (card: Card) => void, detach: (card: Card) => void, isKnownDetail: (card: Card) => boolean, ownedSelector: string) {
  const visible = new Set<Card>();
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      const card = entry.target as Card;
      if (entry.isIntersecting && card.isConnected) {
        visible.add(card);
        update(card);
      } else {
        visible.delete(card);
        detach(card);
      }
    }
  });
  function track(node: Node, match: string, action: (card: Card) => void) {
    if (!(node instanceof HTMLElement)) return;
    if (node.matches(match)) action(node);
    node.querySelectorAll<Card>(match).forEach(action);
  }
  const observe = (card: Card) => observer.observe(card);
  function added(element: Card) {
    if (element.matches(lampa.poster) || isKnownDetail(element)) {
      observe(element);
      return;
    }
    const owner = element.closest<Card>(owners);
    if (owner && visible.has(owner)) update(owner);
  }

  function removed(card: Card) {
    if (card.isConnected) return;
    observer.unobserve(card);
    visible.delete(card);
    detach(card);
  }

  new MutationObserver(mutations => {
    const redraw = new Set<Card>();
    for (const mutation of mutations) {
      mutation.addedNodes.forEach(node => track(node, addedElements, added));
      mutation.removedNodes.forEach(node => track(node, owners, removed));
      const target = mutation.target;
      if (target instanceof HTMLElement && target.matches(ratingViews) &&
          Array.from(mutation.removedNodes).some(node => node instanceof HTMLElement && node.matches(ownedSelector))) {
        const owner = target.closest<Card>(owners);
        if (owner && visible.has(owner)) redraw.add(owner);
      }
    }
    redraw.forEach(update);
  }).observe(document.body, { childList: true, subtree: true });
  document.querySelectorAll<Card>(lampa.poster).forEach(observe);
  for (const event of ['visible', 'update']) document.addEventListener(event, ({ target }) => {
    if (target instanceof HTMLElement && target.matches(lampa.poster)) {
      observe(target);
      if (visible.has(target)) queueMicrotask(() => update(target));
    }
  }, true);
  const shown: ReadonlySet<Card> = visible;
  return { visible: shown, observe };
}
