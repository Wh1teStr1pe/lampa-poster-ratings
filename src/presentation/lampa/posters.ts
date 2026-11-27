import type { DisplayPosterRatings, DisplayedRatings } from '../../application/use_cases/display_poster_ratings';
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

export function present(host: LampaUi, service: DisplayPosterRatings) {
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
    const prepare = () => service.prepare(readCard(detail ? detailMovies.get(card) : card.card_data), readOptions());
    const request = prepare();
    const signature = request.signature;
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
    const render = (ratings: DisplayedRatings) => {
      if (detail) drawDetailRatings(view, ratings);
      else drawBadge(view, ratings);
    };
    const drawIfCurrent = (ratings: DisplayedRatings) => {
      if (bindings.get(card) !== binding || !card.isConnected || card.querySelector(viewSelector) !== view) return;
      if (prepare().signature === signature) render(ratings);
      else update(card);
    };
    render(request.current());
    void request.cached?.().then(drawIfCurrent);
    const refresh = request.refresh;
    if (refresh) timer = setTimeout(() => {
      if (bindings.get(card) === binding && card.isConnected) cancel = refresh(drawIfCurrent);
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
