import type { DetailRatingsViewModel } from '../presenters/detail_ratings_presenter';
import { lampaMarkup } from '../markup/lampa_markup';
import { pluginMarkers as m } from './plugin_markers';

export function drawDetailRatings(row: HTMLElement, model: DetailRatingsViewModel) {
  // Both full-page templates put certification and status in the same row; scores go before them.
  let next: Element | null = row.querySelector(lampaMarkup.detailLabels.split(', ').map(label => ':scope > ' + label).join(', '));
  // Inserting each score before the previous one, from last to first, yields the display order.
  for (const { source, label } of [...model.scores].reverse()) {
    let badge = row.querySelector<HTMLElement>(':scope > [' + m.detailSourceAttribute + '="' + source + '"]');
    if (!label) {
      badge?.remove();
      continue;
    }
    if (!badge) {
      badge = row.ownerDocument.createElement('div');
      badge.className = m.detailScore;
      badge.setAttribute(m.detailSourceAttribute, source);
    }
    if (!badge.parentNode || (next && badge.nextElementSibling !== next)) row.insertBefore(badge, next);
    if (badge.textContent !== label) badge.textContent = label;
    next = badge;
  }
  row.classList.toggle(m.detailActive, model.replacesNative);
}
