import { lampaMarkup } from '../markup/lampa_markup';
import type { DetailScore } from '../presenters/detail_ratings_presenter';
import { pluginMarkers as m } from './plugin_markers';
import { drawScoreBlocks } from './score_blocks';

// Leave the original year and countries alone unless the host also wrote scores there.
function showMetadata(info: HTMLElement, text: string, replacing: boolean) {
  const previous = info.previousElementSibling;
  const current = previous?.classList.contains(m.feedMetadata) ? previous : null;
  if (!replacing || text === info.textContent) {
    current?.remove();
    return;
  }
  const label = current ?? info.ownerDocument.createElement('div');
  if (!current) {
    label.className = m.feedMetadata;
    info.before(label);
  }
  if (label.textContent !== text) label.textContent = text;
}

// The header is common to announcements, episodes and trailers, including miniatures.
export function drawFeedRatings(header: HTMLElement, info: HTMLElement | null, metadata: string, scores: readonly DetailScore[]) {
  const current = header.querySelector<HTMLElement>(':scope > .' + m.feedRow);
  // The host can replace or remove the original field while retaining its container.
  const owner = header.closest(lampaMarkup.feedItem);
  owner?.querySelectorAll('.' + m.feedMetadata).forEach(label => {
    if (!info || label.nextElementSibling !== info) label.remove();
  });
  if (info) showMetadata(info, metadata, scores.length > 0);
  if (!scores.length) {
    current?.remove();
    return;
  }
  const group = current ?? header.ownerDocument.createElement('div');
  if (!current) group.className = m.feedRow;
  const label = header.querySelector(':scope > ' + lampaMarkup.feedLabel);
  if (!current || (label && group.nextElementSibling !== label)) header.insertBefore(group, label);
  drawScoreBlocks(group, scores, m.feedScore);
}
