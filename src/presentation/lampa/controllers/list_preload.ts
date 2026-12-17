import type { CardRatingsInput, DisplayPreferences, PosterRatingsService } from '../../../application/contracts/poster_ratings';

interface ListSnapshot {
  readonly owner: Element;
  readonly cards: readonly CardRatingsInput[];
}

// A list owns one cancellable batch, including records Lampa has not mounted yet.
export function createListPreload(service: Pick<PosterRatingsService, 'preload'>,
  current: () => ListSnapshot | null, preferences: () => DisplayPreferences) {
  const observed = new WeakMap<Element, readonly CardRatingsInput[]>();
  let batch: readonly CardRatingsInput[] | null = null;
  let selection: DisplayPreferences | undefined;
  let cancel: (() => void) | undefined;

  function stop() {
    cancel?.();
    cancel = undefined;
    batch = null;
    selection = undefined;
  }

  function sync() {
    const next = current();
    if (!next) return stop();
    const flags = preferences();
    if (batch === next.cards && selection?.imdb === flags.imdb && selection.kp === flags.kp && selection.enrich === flags.enrich) return;
    stop();
    batch = next.cards;
    selection = flags;
    cancel = service.preload(batch, flags, observed.get(next.owner));
    if (flags.imdb || flags.kp) observed.set(next.owner, batch);
  }

  return { sync, stop };
}
