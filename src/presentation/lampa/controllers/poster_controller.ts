import type { PosterRatingsService, PosterTracking } from '../../../application/contracts/poster_ratings';
import { followDetailPages, followScreenChanges } from '../host/host_event';
import type { LampaHost } from '../host/lampa_host';
import { activeRatingsView, detailHeader, isCollection } from '../host/lampa_views';
import { observeCards, type Card } from '../host/observe_cards';
import { readCard } from '../host/read_card';
import { presentDetailRatings } from '../presenters/detail_ratings_presenter';
import { presentPosterBadge } from '../presenters/poster_badge_presenter';
import { registerSettings } from '../settings/settings_screen';
import { drawBadge } from '../views/badge_view';
import { drawDetailRatings } from '../views/detail_ratings_view';
import { badgeStyle, detailStyle, ownedSelector } from '../views/styles';

interface Binding {
  readonly signature: string;
  readonly view: HTMLElement;
  tracking: PosterTracking | null;
}

// Binds visible posters and detail headers to the ratings service.
export function present(host: LampaHost, service: PosterRatingsService) {
  const detailMovies = new WeakMap<Card, unknown>();
  const bindings = new WeakMap<Card, Binding>();
  const style = document.createElement('style');
  style.textContent = badgeStyle + detailStyle;
  document.head.appendChild(style);
  const readPreferences = registerSettings(host, refresh, async () => {
    try {
      await service.clear();
    } finally {
      for (const card of visible) detach(card);
      refresh();
    }
  });

  function detach(card: Card) {
    bindings.get(card)?.tracking?.dispose();
    bindings.delete(card);
  }

  function update(card: Card) {
    const detail = detailMovies.has(card);
    const activeView = () => activeRatingsView(card, detail);
    const view = activeView();
    if (!view) {
      detach(card);
      return;
    }
    const prepare = () => {
      const data = detail ? detailMovies.get(card) : card.card_data;
      const input = !detail && isCollection(card) ? null : readCard(data);
      return service.prepare(input, readPreferences());
    };
    const plan = prepare();
    const old = bindings.get(card);
    if (old?.tracking && old.signature === plan.signature && old.view === view && (old.tracking.pending || !plan.refreshes)) {
      old.tracking.redraw();
      return;
    }
    detach(card);
    const binding: Binding = { signature: plan.signature, view, tracking: null };
    bindings.set(card, binding);
    binding.tracking = plan.start({
      show: ratings => {
        if (detail) drawDetailRatings(view, presentDetailRatings(ratings));
        else drawBadge(view, presentPosterBadge(ratings));
      },
      isCurrent: () => {
        if (bindings.get(card) !== binding) return false;
        if (activeView() === view && prepare().signature === binding.signature) return true;
        update(card);
        return false;
      },
    });
  }

  function refresh() {
    for (const card of visible) update(card);
  }
  const { visible, observe } = observeCards(update, detach, card => detailMovies.has(card), ownedSelector);
  followDetailPages(host, (element, movie) => {
    const header = detailHeader(element);
    if (!header) return;
    detailMovies.set(header, movie);
    observe(header);
    if (visible.has(header)) update(header);
  });
  followScreenChanges(host, refresh);
}
