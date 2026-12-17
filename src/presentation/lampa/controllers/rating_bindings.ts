import type {
  CardRatingsInput, DisplayedRatings, PosterRatingsPlan, PosterTracking,
} from '../../../application/contracts/poster_ratings';
import type { Card } from '../host/lampa_views';

// A single reading of the current view. The renderer owns its layout-specific metadata.
export interface RatingTarget {
  readonly element: HTMLElement;
  priority?(): 'detail' | 'visible' | 'background';
  readonly input: CardRatingsInput | null;
  show(ratings: DisplayedRatings, tmdb: string | null): void;
}

interface Binding {
  readonly signature: string;
  readonly observation: CardRatingsInput | null;
  target: RatingTarget;
  tracking: PosterTracking | null;
}

// Keep or replace the subscription independently of which Lampa layout owns the view.
export function createRatingBindings(
  read: (card: Card) => RatingTarget | null,
  prepare: (input: CardRatingsInput | null, previous?: CardRatingsInput | null) => PosterRatingsPlan,
) {
  const bindings = new WeakMap<Card, Binding>();

  function detach(card: Card) {
    bindings.get(card)?.tracking?.dispose();
    bindings.delete(card);
  }

  function preview(card: Card) {
    if (bindings.has(card)) return;
    const target = read(card);
    if (!target) return;
    const plan = prepare(target.input);
    target.show(plan.preview(), plan.tmdb);
  }

  function update(card: Card) {
    const target = read(card);
    if (!target) return detach(card);
    const old = bindings.get(card);
    const plan = prepare(target.input, old?.observation);
    if (old?.tracking && old.signature === plan.signature && old.target.element === target.element && plan.keeps(old.tracking)) {
      old.target = target;
      old.tracking.redraw();
      return;
    }
    detach(card);
    const binding: Binding = { signature: plan.signature, observation: plan.observation, target, tracking: null };
    bindings.set(card, binding);
    const tracking = plan.start({
      priority: () => binding.target.priority?.() ?? 'visible',
      show: ratings => binding.target.show(ratings, plan.tmdb),
      isCurrent: () => {
        if (bindings.get(card) !== binding) return false;
        const current = read(card);
        if (current && current.element === binding.target.element && prepare(current.input).signature === binding.signature) {
          binding.target = current;
          return true;
        }
        update(card);
        return false;
      },
    });
    // The first synchronous draw can detach or rebind this card before start returns.
    if (bindings.get(card) === binding) binding.tracking = tracking;
    else tracking.dispose();
  }

  return { update, detach, preview };
}
