import type { PosterRatings } from '../../application/use_cases/poster_ratings';
import { selectRatings } from '../../domain/services/select_ratings';
import { cacheKey, emptyRatings, type Ratings } from '../../domain/value_objects/ratings';
import { badgeStyle, drawBadge } from './badge';
import { detailStyle, drawDetailRatings } from './detail_ratings';
import { readCard } from './read_card';
import { settings, type LampaUi } from './settings';

type Card = HTMLElement & { card_data?: unknown };
const selector = '.card:not(.card--collection)';

export function present(host: LampaUi, service: PosterRatings) {
  const detailMovies = new WeakMap<Card, unknown>();
  const visible = new Set<Card>();
  const bindings = new WeakMap<Card, { signature: string; view: HTMLElement; dispose(): void }>();
  const style = document.createElement('style');
  style.textContent = badgeStyle + detailStyle;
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
    const detail = detailMovies.has(card);
    const viewSelector = detail ? '.full-start-new__rate-line' : '.card__view';
    const view = card.querySelector<HTMLElement>(viewSelector);
    if (!card.isConnected || !view || (activity && !activity.classList.contains('activity--active'))) {
      detach(card);
      return;
    }
    const data = readCard(detail ? detailMovies.get(card) : card.card_data);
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
      if (bindings.get(card) === binding && card.isConnected && card.querySelector(viewSelector) === view) {
        const current = readCard(detail ? detailMovies.get(card) : card.card_data);
        if (media && (!current?.media || cacheKey(current.media) !== cacheKey(media))) return;
        const ratings = selectRatings(current?.direct ?? emptyRatings, cached, options);
        if (detail) drawDetailRatings(view, ratings);
        else drawBadge(view, ratings);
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
  function track(node: Node, action: (card: Card) => void, match = selector) {
    if (!(node instanceof HTMLElement)) return;
    if (node.matches(match)) action(node);
    node.querySelectorAll<Card>(match).forEach(action);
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
      }, selector + ', .full-start-new'));
    }
  }).observe(document.body, { childList: true, subtree: true });
  host.Listener.follow('full', event => {
    if (event.type !== 'complite' || !event.data?.movie) return;
    const body = event.body instanceof HTMLElement ? event.body : event.body?.[0];
    if (!(body instanceof HTMLElement)) return;
    const header = body.matches('.full-start-new') ? body : body.querySelector<HTMLElement>('.full-start-new');
    if (!header) return;
    detailMovies.set(header, event.data.movie);
    observe(header);
    if (visible.has(header)) update(header);
  });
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
