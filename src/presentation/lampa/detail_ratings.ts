import type { DisplayedRatings } from '../../application/use_cases/display_poster_ratings';

export const detailStyle = '.lpr-detail-active > .rate--tmdb,.lpr-detail-active > .rate--imdb,' +
  '.lpr-detail-active > .rate--kp{display:none!important}';

export function drawDetailRatings(row: HTMLElement, ratings: DisplayedRatings) {
  // Both full-page templates put certification and status in the same row.
  const age = row.querySelector(':scope > .full-start__pg, :scope > .full-start__status');
  let next: Element | null = age;
  for (const [source, title] of [['kp', 'KP'], ['imdb', 'IMDb']] as const) {
    let badge = row.querySelector<HTMLElement>(':scope > [data-lpr-source="' + source + '"]');
    const value = ratings[source];
    if (!value) {
      badge?.remove();
      continue;
    }
    if (!badge) {
      badge = row.ownerDocument.createElement('div');
      badge.className = 'full-start__rate';
      badge.dataset.lprSource = source;
      const number = row.ownerDocument.createElement('div');
      const name = row.ownerDocument.createElement('div');
      name.textContent = title;
      badge.append(number, name);
    }
    if (!badge.parentNode || (next && badge.nextElementSibling !== next)) row.insertBefore(badge, next);
    const number = badge.firstElementChild;
    if (number && number.textContent !== value) number.textContent = value;
    next = badge;
  }
  row.classList.toggle('lpr-detail-active', Boolean(ratings.imdb || ratings.kp));
}
