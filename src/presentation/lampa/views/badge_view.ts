import type { PosterBadgeViewModel } from '../presenters/poster_badge_presenter';
import { pluginMarkers as m } from './plugin_markers';

export function drawBadge(view: HTMLElement, model: PosterBadgeViewModel) {
  let badge = view.querySelector<HTMLElement>(':scope > .' + m.posterBadge);
  if (!model.label) {
    badge?.remove();
    if (view.classList.contains(m.posterHasRatings)) view.classList.remove(m.posterHasRatings);
    return;
  }
  if (!badge) {
    badge = view.ownerDocument.createElement('span');
    badge.className = m.posterBadge;
    view.appendChild(badge);
  }
  if (badge.textContent !== model.label) badge.textContent = model.label;
  if (!view.classList.contains(m.posterHasRatings)) view.classList.add(m.posterHasRatings);
}
