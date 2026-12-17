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
  let cancel: (() => void) | undefined;

  function stop() {
    cancel?.();
    cancel = undefined;
    batch = null;
  }

  function sync() {
    const next = current();
    if (batch === (next?.cards ?? null)) return;
    stop();
    if (next) {
      batch = next.cards;
      const flags = preferences();
      cancel = service.preload(batch, flags, observed.get(next.owner));
      if (flags.imdb || flags.kp) observed.set(next.owner, batch);
    }
  }

  return { sync, stop };
}
