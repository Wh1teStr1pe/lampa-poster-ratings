import type { DetailScore } from '../presenters/detail_ratings_presenter';
import { lampaMarkup } from '../markup/lampa_markup';
import { pluginMarkers as m } from './plugin_markers';
import { drawScoreBlocks } from './score_blocks';

export function drawDetailRatings(row: HTMLElement, scores: readonly DetailScore[]) {
  // Cardify puts the reaction before this row. Insert scores before age and status in both themes.
  const next = row.querySelector(lampaMarkup.detailLabels.split(', ').map(label => ':scope > ' + label).join(', '));
  drawScoreBlocks(row, scores, m.detailScore, next);
  row.classList.toggle(m.detailActive, scores.length > 0);
}
