import type { DisplayPosterRatings, DisplayedRatings } from '../../application/use_cases/display_poster_ratings';
import { badgeStyle, drawBadge } from './badge';
import { detailStyle, drawDetailRatings } from './detail_ratings';
import { readCard } from './read_card';
import { settings, type SettingsHost } from './settings';
import { observeCards, type Card } from './observe_cards';
import { isLampaEvent, readDetailEvent } from './host_event';

export interface LampaUi extends SettingsHost {
  Listener: { follow(event: string, callback: (event: unknown) => void): void };
}

export function present(host: LampaUi, service: DisplayPosterRatings) {
  const detailMovies = new WeakMap<Card, unknown>();
  const bindings = new WeakMap<Card, { signature: string; view: HTMLElement; refreshing: boolean; redraw(): void; dispose(): void }>();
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
    const detail = detailMovies.has(card);
    const viewSelector = detail ? '.full-start-new__rate-line' : '.card__view';
    const activeView = () => {
      const activity = card.closest('.activity');
      if (!card.isConnected || (activity && !activity.classList.contains('activity--active'))) return null;
      return card.querySelector<HTMLElement>(viewSelector);
    };
    const view = activeView();
    if (!view) {
      detach(card);
      return;
    }
    const prepare = () => {
      const data = detail ? detailMovies.get(card) : card.card_data;
      const input = !detail && card.matches('.card--collection') ? null : readCard(data);
      return service.prepare(input, readOptions());
    };
    const request = prepare();
    const signature = request.signature;
    const old = bindings.get(card);
    if (old?.signature === signature && old.view === view && (old.refreshing || !request.refresh)) {
      old.redraw();
      return;
    }
    detach(card);
    let timer: ReturnType<typeof setTimeout> | undefined;
    let cancel: (() => void) | undefined;
    let previous: DisplayedRatings | undefined;
    const binding = {
      signature, view, refreshing: Boolean(request.refresh),
      redraw(displayed = request.current(previous)) {
        previous = displayed;
        if (detail) drawDetailRatings(view, displayed);
        else drawBadge(view, displayed);
      },
      dispose() { clearTimeout(timer); cancel?.(); },
    };
    bindings.set(card, binding);
    const isCurrent = () => {
      if (bindings.get(card) !== binding) return false;
      if (activeView() === view && prepare().signature === signature) return true;
      update(card);
      return false;
    };
    const drawIfCurrent = (ratings: DisplayedRatings) => {
      if (!isCurrent()) return;
      binding.redraw(ratings);
    };
    binding.redraw();
    void request.cached?.().then(drawIfCurrent);
    const refresh = request.refresh;
    if (refresh) timer = setTimeout(() => {
      if (isCurrent()) cancel = refresh(ratings => {
        binding.refreshing = false;
        drawIfCurrent(ratings);
      });
    }, 300);
  }

  function refresh() {
    for (const card of visible) update(card);
  }
  const { visible, observe } = observeCards(update, detach, card => detailMovies.has(card));
  host.Listener.follow('full', event => {
    const detail = readDetailEvent(event);
    if (!detail) return;
    const body = detail.element;
    const header = body.matches('.full-start-new') ? body : body.querySelector<HTMLElement>('.full-start-new');
    if (!header) return;
    detailMovies.set(header, detail.movie);
    observe(header);
    if (visible.has(header)) update(header);
  });
  host.Listener.follow('activity', event => {
    if (isLampaEvent(event) && (event.type === 'start' || event.type === 'archive')) requestAnimationFrame(refresh);
  });
}
