import type { FeedCard } from '../host/feed_cards';
import type { LampaHost } from '../host/lampa_host';
import { activeRatingsView, hasPosterCount, isFeedItem, isTorrentHeader, readTorrentCard, readPosterCard, type Card } from '../host/lampa_views';
import { readCard } from '../host/read_card';
import { presentDetailRatings } from '../presenters/detail_ratings_presenter';
import { presentPosterBadge } from '../presenters/poster_badge_presenter';
import { drawBadge } from '../views/badge_view';
import { createDetailLayout } from '../views/detail_layout';
import { drawDetailRatings } from '../views/detail_ratings_view';
import { drawTorrentRatings } from '../views/torrent_ratings_view';
import { drawFeedRatings } from '../views/feed_ratings_view';
import { createDetailHandoff } from './detail_handoff';
import type { RatingTarget } from './rating_bindings';

// Pair each host input with its own presentation. A new layout need not change subscription handling.
export function createRatingTargets(
  details: Pick<WeakMap<Card, unknown>, 'has' | 'get'>,
  readFeed: (item: HTMLElement) => FeedCard,
  inViewport: (card: Card) => boolean,
  host: Pick<LampaHost, 'Activity'> = {},
) {
  const handoff = createDetailHandoff();
  const layout = createDetailLayout();
  function read(card: Card): RatingTarget | null {
    const detail = details.has(card);
    const element = activeRatingsView(card, detail);
    if (!element) return null;
    if (detail) {
      const input = readCard(details.get(card));
      return {
        element, input, priority: () => 'detail',
        show(ratings, tmdb) {
          drawDetailRatings(element, presentDetailRatings(ratings, tmdb));
          layout.watch(card);
          handoff.displayed(input, ratings);
        },
      };
    }
    if (isTorrentHeader(card)) return {
      element, input: handoff.forSidebar(readTorrentCard(card, host)), priority: () => 'detail',
      show: (ratings, tmdb) => drawTorrentRatings(element, presentDetailRatings(ratings, tmdb)),
    };
    if (isFeedItem(card)) {
      const { input, metadata, info } = readFeed(card);
      return {
        element, input, priority: () => inViewport(card) ? 'visible' : 'background',
        show: (ratings, tmdb) => drawFeedRatings(element, info, metadata, presentDetailRatings(ratings, tmdb)),
      };
    }
    return {
      element, input: readPosterCard(card), priority: () => inViewport(card) ? 'visible' : 'background',
      show: (ratings, tmdb) => drawBadge(element, presentPosterBadge(ratings, tmdb), hasPosterCount(card)),
    };
  }
  return { read, detach: layout.detach, advance: handoff.advance, reset: handoff.reset };
}
