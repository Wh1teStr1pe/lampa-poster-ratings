import type { DetailScore } from '../presenters/detail_ratings_presenter';
import { drawDetailRatings } from './detail_ratings_view';
import { pluginMarkers as m } from './plugin_markers';

export function drawTorrentRatings(header: HTMLElement, scores: readonly DetailScore[]) {
  const current = header.querySelector<HTMLElement>(':scope > .' + m.torrentRow);
  header.classList.toggle(m.torrentActive, scores.length > 0);
  if (!scores.length) {
    current?.remove();
    return;
  }
  const row = current ?? header.ownerDocument.createElement('div');
  if (!current) {
    row.className = m.torrentRow;
    header.appendChild(row);
  }
  drawDetailRatings(row, scores);
}
