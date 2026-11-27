import type { DisplayedRatings } from '../../application/use_cases/display_poster_ratings';

export const badgeStyle = '.has-poster-ratings > .card__vote{display:none!important}' +
  '.lampa-poster-ratings{position:absolute;z-index:2;top:.35em;right:.35em;padding:.25em .4em;' +
  'background:#171717;color:white;border-radius:.25em;font-size:.85em;line-height:1.2;white-space:nowrap;pointer-events:none}';

export function drawBadge(view: HTMLElement, ratings: DisplayedRatings) {
  const label = [ratings.imdb && 'IMDb ' + ratings.imdb, ratings.kp && 'KP ' + ratings.kp].filter(Boolean).join(' · ');
  let badge = view.querySelector<HTMLElement>(':scope > .lampa-poster-ratings');
  if (!label) {
    badge?.remove();
    if (view.classList.contains('has-poster-ratings')) view.classList.remove('has-poster-ratings');
    return;
  }
  if (!badge) {
    badge = view.ownerDocument.createElement('span');
    badge.className = 'lampa-poster-ratings';
    view.appendChild(badge);
  }
  if (badge.textContent !== label) badge.textContent = label;
  if (!view.classList.contains('has-poster-ratings')) view.classList.add('has-poster-ratings');
}
