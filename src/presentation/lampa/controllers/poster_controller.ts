import type { PosterRatingsService } from '../../../application/contracts/poster_ratings';
import { followCatalogRows } from '../host/catalog_rows';
import { followFeedCards } from '../host/feed_cards';
import { followDetailPages, followScreenChanges } from '../host/host_event';
import type { LampaHost } from '../host/lampa_host';
import { detailHeader, type Card } from '../host/lampa_views';
import { observeCards } from '../host/observe_cards';
import { showExtensionIcon } from '../settings/extension_icon';
import { registerSettings } from '../settings/settings_screen';
import { ownedSelector } from '../views/plugin_markers';
import { installStyles } from '../views/styles';
import { createListPreload } from './list_preload';
import { createRatingBindings } from './rating_bindings';
import { createRatingTargets } from './rating_targets';

// Wire Lampa events and settings to one set of bindings per page.
export function present(host: LampaHost, service: PosterRatingsService, document: Document) {
  const detailMovies = new WeakMap<Card, unknown>();
  installStyles(document);
  const feed = followFeedCards(host, document, refresh);
  const currentRow = followCatalogRows(host, () => preload.sync());
  const targets = createRatingTargets(detailMovies, feed.read, card => inViewport(card), host);
  const readPreferences = registerSettings(host, () => {
    preload.stop();
    refresh();
  }, async () => {
    preload.stop();
    targets.reset();
    try {
      await service.clear();
    } finally {
      for (const card of visible) detach(card);
      refresh();
    }
  });
  const preload = createListPreload(service, () => feed.current() ?? currentRow(), readPreferences);
  const { update, detach: stopTracking, preview } = createRatingBindings(targets.read, (input, previous) => service.prepare(input, readPreferences(), previous));
  function detach(card: Card) {
    targets.detach(card);
    stopTracking(card);
  }
  const { visible, observe, inViewport, redrawPreviews } = observeCards(document, update, detach,
    card => detailMovies.has(card), ownedSelector, preload.sync, preview, showExtensionIcon);

  function refresh() {
    for (const card of visible) update(card);
    redrawPreviews();
    preload.sync();
  }

  followDetailPages(host, (element, movie) => {
    const header = detailHeader(element);
    if (!header) return;
    detailMovies.set(header, movie);
    observe(header);
    if (visible.has(header)) update(header);
  });
  followScreenChanges(host, refresh, type => {
    // Lampa also emits archive directly after start when returning to a screen.
    if (type === 'start') targets.advance();
    // Network consent must take effect even if Lampa suspends the next frame.
    const flags = readPreferences();
    if (!flags.enrich || !(flags.imdb || flags.kp)) refresh();
  });
}
