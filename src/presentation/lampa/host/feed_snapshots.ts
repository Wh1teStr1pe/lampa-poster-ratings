import { lampaMarkup as markup } from '../markup/lampa_markup';
import { posterFile, readFeedResponse, type FeedLookup } from './feed_index';
import type { LampaHost } from './lampa_host';

interface RenderedEntry {
  readonly image: string | null;
  readonly text: string | null;
}

function artwork(item: Element) {
  const file = posterFile(item.querySelector(markup.feedPoster)?.getAttribute('src'));
  return file && file !== 'img_broken.svg' ? file : null;
}

// Lampa enriches its payload in place. The previous feed can still be mounted
// when a new response arrives. Switch both lookup and preload on the new render.
export function createFeedSnapshots(host: Pick<LampaHost, 'Listener'>, document: Document, refresh: () => void) {
  const feeds = new WeakMap<Element, FeedLookup>();
  const pending = new WeakMap<Element, { lookup: FeedLookup; previous: WeakMap<Element, RenderedEntry> }>();
  const activeBody = () => document.querySelector('.' + markup.activeActivity + ' ' + markup.activityBody);

  // Lampa 3.5.3 spells its request success event this way.
  host.Listener.follow('request_secuses', event => {
    const lookup = readFeedResponse(event);
    if (!lookup) return;
    const body = activeBody();
    if (!body) return;
    const items = body.querySelectorAll(markup.feedItem);
    if (items.length && feeds.has(body)) {
      const previous = new WeakMap<Element, RenderedEntry>();
      items.forEach(item => previous.set(item, {
        image: artwork(item), text: item.querySelector(markup.feedInfo)?.textContent ?? null,
      }));
      pending.set(body, { lookup, previous });
      return;
    }
    pending.delete(body);
    feeds.set(body, lookup);
    if (items.length) refresh();
  });

  document.addEventListener('update', ({ target }) => {
    if (!(target instanceof HTMLElement) || !target.matches(markup.feedItem)) return;
    const body = target.closest(markup.activityBody);
    if (body) pending.get(body)?.previous.delete(target);
  }, true);

  return {
    find(item: HTMLElement, info: HTMLElement | null) {
      const body = item.closest(markup.activityBody);
      const image = artwork(item);
      if (!body) return null;
      const next = pending.get(body);
      const previous = next?.previous.get(item);
      if (next && (!previous || (image && (previous.image !== image || previous.text !== (info?.textContent ?? null))))) {
        feeds.set(body, next.lookup);
        pending.delete(body);
        queueMicrotask(refresh);
      }
      return feeds.get(body)?.find(image) ?? null;
    },
    current() {
      const body = activeBody();
      if (!body?.querySelector(markup.feedItem)) return null;
      const cards = feeds.get(body)?.all();
      return cards ? { owner: body, cards } : null;
    },
  };
}
