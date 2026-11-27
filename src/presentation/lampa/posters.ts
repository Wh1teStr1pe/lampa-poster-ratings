import type { PosterRatings } from '../../application/use_cases/poster_ratings';
import { selectRatings } from '../../domain/services/select_ratings';
import { cacheKey, emptyRatings, type Ratings } from '../../domain/value_objects/ratings';
import { badgeStyle, drawBadge } from './badge';
import { detailStyle, drawDetailRatings } from './detail_ratings';
import { readCard } from './read_card';
import { settings, type SettingsHost } from './settings';
import { observeCards, type Card } from './observe_cards';

interface LampaEvent {
  type: string;
  data?: { movie?: unknown };
  body?: HTMLElement | ArrayLike<HTMLElement>;
}

export interface LampaUi extends SettingsHost {
  Listener: { follow(event: string, callback: (event: LampaEvent) => void): void };
}

export function present(host: LampaUi, service: PosterRatings) {
  const detailMovies = new WeakMap<Card, unknown>();
  const bindings = new WeakMap<Card, { signature: string; view: HTMLElement; dispose(): void }>();
  const style = document.createElement('style');
  style.textContent = badgeStyle + detailStyle;
  document.head.appendChild(style);
  const readOptions = settings(host, refresh, async () => {
    try {
      await service.clear();
    } finally {
      for (const card of visible) detach(card);
      refresh();
    }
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
  const { visible, observe } = observeCards(update, detach);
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
  host.Listener.follow('activity', ({ type }) => {
    if (type === 'start' || type === 'archive') requestAnimationFrame(refresh);
  });
}
