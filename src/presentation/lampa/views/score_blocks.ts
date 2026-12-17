import type { DetailScore } from '../presenters/detail_ratings_presenter';
import { lampaMarkup } from '../markup/lampa_markup';

// Reuse Lampa's score markup and CSS. Keep host-owned scores intact for fallback.
function createScore(document: Document, score: DetailScore, marker: string) {
  const badge = document.createElement('div');
  badge.className = lampaMarkup.detailScoreClass + ' ' + marker;
  badge.dataset.lprSource = score.source;
  badge.appendChild(document.createElement('div'));
  badge.appendChild(document.createElement('div')).textContent = score.name;
  return badge;
}

export function drawScoreBlocks(row: HTMLElement, scores: readonly DetailScore[], marker: string, next: Element | null = null) {
  const badges = row.querySelectorAll<HTMLElement>(':scope > .' + marker);
  const existing = new Map(Array.from(badges, badge => [badge.dataset.lprSource, badge]));
  for (const [source, badge] of existing) {
    if (!scores.some(score => score.source === source)) badge.remove();
  }
  for (const score of [...scores].reverse()) {
    const badge = existing.get(score.source) ?? createScore(row.ownerDocument, score, marker);
    const value = badge.firstElementChild!;
    if (value.textContent !== score.value) value.textContent = score.value;
    if (!badge.parentNode || (next && badge.nextElementSibling !== next)) row.insertBefore(badge, next);
    next = badge;
  }
}
