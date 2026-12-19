import { extensionRow, extensionTargets, type ExtensionChanged } from './extension_row';
import { createCatalogWindow } from './catalog_window';
import { lampaMarkup as lampa } from '../markup/lampa_markup';
import type { Card } from './lampa_views';

const cards = [lampa.poster, lampa.feedItem, lampa.torrentHeader].join(', ');
const owners = cards + ', ' + lampa.detailHeader;
const addedElements = [owners, lampa.extension, lampa.posterRatings, lampa.posterNativeVote, lampa.feedHeader, lampa.feedLabel, lampa.feedInfo, lampa.feedPoster, lampa.detailRatings, lampa.detailLabels].join(', ');
const ratingViews = [lampa.posterRatings, lampa.detailRatings, lampa.feedItem + ' *', lampa.torrentHeader, lampa.torrentHeader + ' > div'].join(', ');
const nativeValues = lampa.posterNativeVote + ', ' + lampa.feedInfo;

// Artwork can change identity even before a header mounts. Removing inline
// metadata needs a redraw only if a header survives to display the old scores.
function removedFeedField(node: Node, target: HTMLElement) {
  if (!(node instanceof HTMLElement)) return false;
  if (node.matches(lampa.feedPoster) || node.querySelector(lampa.feedPoster)) return true;
  return !!((node.matches(lampa.feedInfo) || node.querySelector(lampa.feedInfo)) &&
    target.closest(lampa.feedItem)?.querySelector(lampa.feedHeader));
}

// `ownedSelector` matches the elements the plugin draws, so their removal triggers a redraw.
export function observeCards(document: Document, update: (card: Card) => void, detach: (card: Card) => void,
  isKnownDetail: (card: Card) => boolean, ownedSelector: string, listChanged: () => void = () => {},
  preview: (card: Card) => void = () => {}, extensionChanged?: ExtensionChanged) {
  const visible = new Set<Card>();
  const onscreen = new WeakSet<Card>();
  const nearby = createCatalogWindow(document, reconcile);

  function reconcile(card: Card) {
    const track = card.isConnected && (onscreen.has(card) || nearby.has(card) || card.matches(lampa.feedItem));
    if (track) {
      if (visible.has(card)) return;
      visible.add(card);
      update(card);
    } else {
      visible.delete(card);
      detach(card);
    }
  }
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      const card = entry.target as Card;
      const entering = entry.isIntersecting && card.isConnected && !onscreen.has(card) && visible.has(card);
      if (entry.isIntersecting && card.isConnected) onscreen.add(card);
      else onscreen.delete(card);
      reconcile(card);
      if (entering) update(card);
    }
  });
  function track(node: Node, match: string, action: (card: Card) => void) {
    if (!(node instanceof HTMLElement)) return;
    if (node.matches(match)) action(node);
    node.querySelectorAll<Card>(match).forEach(action);
  }
  // Coalesce list changes from the same host render.
  let pending = false;
  function scheduleListChange() {
    if (pending) return;
    pending = true;
    queueMicrotask(() => { pending = false; listChanged(); });
  }
  function observe(card: Card) {
    if (!card.isConnected) return;
    observer.observe(card);
    if (card.matches(lampa.feedItem)) {
      if (!visible.has(card)) {
        reconcile(card);
        scheduleListChange();
      }
    } else if (card.matches(lampa.torrentHeader) || isKnownDetail(card) || nearby.add(card)) preview(card);
  }
  function added(element: Card) {
    if (element.matches(lampa.extension)) return extensionRow(element, extensionChanged);
    if (element.matches(cards) || isKnownDetail(element)) {
      observe(element);
      return;
    }
    const owner = element.closest<Card>(owners);
    if (owner && visible.has(owner)) update(owner);
  }

  function removed(card: Card) {
    if (card.isConnected) return;
    observer.unobserve(card);
    onscreen.delete(card);
    nearby.remove(card);
    scheduleListChange();
    visible.delete(card);
    detach(card);
  }

  new MutationObserver(mutations => {
    const redraw = new Set<Card>();
    for (const mutation of mutations) {
      mutation.addedNodes.forEach(node => track(node, addedElements, added));
      mutation.removedNodes.forEach(node => track(node, owners, removed));
      const target = mutation.target;
      if (!(target instanceof HTMLElement)) continue;
      if (target.matches(extensionTargets)) {
        extensionRow(target.closest(lampa.extension), extensionChanged);
        continue;
      }
      const feedChanged = mutation.type === 'attributes' ? target.matches(lampa.feedPoster) :
        Array.from(mutation.removedNodes).some(node => removedFeedField(node, target));
      const lostBadge = mutation.removedNodes.length && target.matches(ratingViews) &&
        Array.from(mutation.removedNodes).some(node => node instanceof HTMLElement && node.matches(ownedSelector));
      if (feedChanged || lostBadge || target.matches(nativeValues)) {
        const owner = target.closest<Card>(owners);
        if (owner && visible.has(owner)) redraw.add(owner);
      }
    }
    redraw.forEach(update);
  }).observe(document.body, { childList: true, subtree: true, attributeFilter: ['src'] });
  document.querySelectorAll(lampa.extension).forEach(item => extensionRow(item, extensionChanged));
  document.querySelectorAll<Card>(cards).forEach(observe);
  for (const event of ['visible', 'update']) document.addEventListener(event, ({ target }) => {
    if (target instanceof HTMLElement && target.matches(cards)) {
      observe(target);
      if (visible.has(target)) queueMicrotask(() => update(target));
    }
  }, true);
  const shown: ReadonlySet<Card> = visible;
  return {
    visible: shown, observe, inViewport: (card: Card) => onscreen.has(card),
    redrawPreviews: () => {
      nearby.redraw(preview);
      // A settings change or cache reset can happen before the first visibility event.
      document.querySelectorAll<Card>(lampa.torrentHeader).forEach(preview);
    },
  };
}
