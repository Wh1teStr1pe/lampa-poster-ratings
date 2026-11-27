export type Card = HTMLElement & { card_data?: unknown };
const selector = '.card:not(.card--collection)';
const owners = '.card, .full-start-new';
const addedElements = owners + ', .card__view, .full-start-new__rate-line, .full-start__pg, .full-start__status';

export function observeCards(update: (card: Card) => void, detach: (card: Card) => void, isKnownDetail: (card: Card) => boolean) {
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
    if (element.matches(selector) || isKnownDetail(element)) {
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
      if (target instanceof HTMLElement && target.matches('.card__view, .full-start-new__rate-line') &&
          Array.from(mutation.removedNodes).some(node => node instanceof HTMLElement && node.matches('.lampa-poster-ratings, [data-lpr-source]'))) {
        const owner = target.closest<Card>(owners);
        if (owner && visible.has(owner)) redraw.add(owner);
      }
    }
    redraw.forEach(update);
  }).observe(document.body, { childList: true, subtree: true });
  document.querySelectorAll<Card>(selector).forEach(observe);
  for (const event of ['visible', 'update']) document.addEventListener(event, ({ target }) => {
    if (target instanceof HTMLElement && target.matches('.card')) {
      if (target.matches(selector)) observe(target);
      if (visible.has(target)) queueMicrotask(() => update(target));
    }
  }, true);
  return { visible, observe };
}
