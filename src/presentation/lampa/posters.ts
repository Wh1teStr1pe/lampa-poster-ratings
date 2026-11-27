import type { PosterRatings } from '../../application/use_cases/poster_ratings';
import { selectRatings } from '../../domain/services/select_ratings';
import { cacheKey, emptyRatings, type Ratings } from '../../domain/value_objects/ratings';
import { badgeStyle, drawBadge } from './badge';
import { readCard } from './read_card';
import { settings, type LampaUi } from './settings';

type Card = HTMLElement & { card_data?: unknown };
const selector = '.card:not(.card--collection)';

export function present(host: LampaUi, service: PosterRatings) {
  const visible = new Set<Card>();
  const bindings = new WeakMap<Card, { signature: string; view: HTMLElement; dispose(): void }>();
  const style = document.createElement('style');
  style.textContent = badgeStyle;
  document.head.appendChild(style);
  const readOptions = settings(host, refresh, () => {
    void service.clear().then(() => {
      for (const card of visible) detach(card);
      refresh();
    });
  });

  function detach(card: Card) {
    bindings.get(card)?.dispose();
    bindings.delete(card);
  }

  function update(card: Card) {
    const activity = card.closest('.activity');
    const view = card.querySelector<HTMLElement>('.card__view');
    if (!card.isConnected || !view || (activity && !activity.classList.contains('activity--active'))) {
      detach(card);
      return;
    }
    const data = readCard(card.card_data);
    const options = readOptions();
    const media = data?.media;
    const direct = data?.direct ?? emptyRatings;
    const signature = JSON.stringify([media && cacheKey(media), direct.imdb, direct.kp, options.imdb, options.kp, options.enrich]);
    const old = bindings.get(card);
    if (old?.signature === signature && old.view === view) return;
    detach(card);
    let timer: ReturnType<typeof setTimeout> | undefined;
    let cancel: (() => void) | undefined;
    const binding = {
      signature, view,
      dispose() { clearTimeout(timer); cancel?.(); },
    };
    bindings.set(card, binding);
    const draw = (cached: Ratings) => {
      if (bindings.get(card) === binding && card.isConnected && card.querySelector('.card__view') === view) {
        const current = readCard(card.card_data);
        if (media && (!current?.media || cacheKey(current.media) !== cacheKey(media))) return;
        drawBadge(view, selectRatings(current?.direct ?? emptyRatings, cached, options));
      }
    };
    draw(media ? service.peek(media) : emptyRatings);
    if (!media || ((!options.imdb || direct.imdb) && (!options.kp || direct.kp))) return;
    void service.cached(media).then(draw);
    if (options.enrich) timer = setTimeout(() => {
      if (bindings.get(card) === binding && card.isConnected) cancel = service.refresh(media, draw);
    }, 300);
  }

  function refresh() {
    for (const card of visible) update(card);
  }
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      const card = entry.target as Card;
      if (entry.isIntersecting && card.isConnected) { visible.add(card); update(card); }
      else { visible.delete(card); detach(card); }
    }
  });
  function track(node: Node, action: (card: Card) => void) {
    if (!(node instanceof HTMLElement)) return;
    if (node.matches(selector)) action(node);
    node.querySelectorAll<Card>(selector).forEach(action);
  }
  const observe = (card: Card) => observer.observe(card);
  new MutationObserver(mutations => {
    for (const mutation of mutations) {
      mutation.addedNodes.forEach(node => track(node, observe));
      mutation.removedNodes.forEach(node => track(node, card => {
        if (card.isConnected) return;
        observer.unobserve(card);
        visible.delete(card);
        detach(card);
      }));
    }
  }).observe(document.body, { childList: true, subtree: true });
  document.querySelectorAll<Card>(selector).forEach(observe);
  for (const event of ['visible', 'update']) document.addEventListener(event, ({ target }) => {
    if (target instanceof HTMLElement && target.matches(selector)) {
      observe(target);
      if (visible.has(target)) queueMicrotask(() => update(target));
    }
  }, true);
  host.Listener.follow('activity', ({ type }) => {
    if (type === 'start' || type === 'archive') requestAnimationFrame(refresh);
  });
}
