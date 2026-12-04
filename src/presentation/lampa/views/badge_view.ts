import type { PosterBadgeViewModel } from '../presenters/poster_badge_presenter';

export function drawBadge(view: HTMLElement, model: PosterBadgeViewModel) {
  let badge = view.querySelector<HTMLElement>(':scope > .lampa-poster-ratings');
  if (!model.label) {
    badge?.remove();
    if (view.classList.contains('has-poster-ratings')) view.classList.remove('has-poster-ratings');
    return;
  }
  if (!badge) {
    badge = view.ownerDocument.createElement('span');
    badge.className = 'lampa-poster-ratings';
    view.appendChild(badge);
  }
  if (badge.textContent !== model.label) badge.textContent = model.label;
  if (!view.classList.contains('has-poster-ratings')) view.classList.add('has-poster-ratings');
}
