import type { DetailRatingsViewModel } from '../presenters/detail_ratings_presenter';

export function drawDetailRatings(row: HTMLElement, model: DetailRatingsViewModel) {
  // Both full-page templates put certification and status in the same row.
  let next: Element | null = row.querySelector(':scope > .full-start__pg, :scope > .full-start__status');
  for (const { source, label } of model.scores) {
    let badge = row.querySelector<HTMLElement>(':scope > [data-lpr-source="' + source + '"]');
    if (!label) {
      badge?.remove();
      continue;
    }
    if (!badge) {
      badge = row.ownerDocument.createElement('div');
      badge.className = 'lpr-detail-score';
      badge.dataset.lprSource = source;
    }
    if (!badge.parentNode || (next && badge.nextElementSibling !== next)) row.insertBefore(badge, next);
    if (badge.textContent !== label) badge.textContent = label;
    next = badge;
  }
  row.classList.toggle('lpr-detail-active', model.replacesNative);
}
