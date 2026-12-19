import type { PosterBadgeViewModel } from '../presenters/poster_badge_presenter';
import { lampaMarkup } from '../markup/lampa_markup';
import { pluginMarkers as m } from './plugin_markers';

// Character budget of a single line at the standard poster width.
const regularLineCapacity = 28;

export function drawBadge(view: HTMLElement, model: PosterBadgeViewModel, hasCounter = false) {
  let badge = view.querySelector<HTMLElement>(':scope > .' + m.posterBadge);
  if (!model.labels.length) {
    badge?.remove();
    if (view.classList.contains(m.posterHasRatings)) view.classList.remove(m.posterHasRatings);
    if (view.classList.contains(m.posterHasCount)) view.classList.remove(m.posterHasCount);
    return;
  }
  if (!badge) {
    badge = view.ownerDocument.createElement('span');
    badge.className = m.posterBadge;
    view.appendChild(badge);
  }
  const compact = drawLabels(badge, model.labels) > regularLineCapacity;
  if (badge.classList.contains(m.compactBadge) !== compact) badge.classList.toggle(m.compactBadge, compact);
  // Lampa also uses the vote slot for reaction counts such as 14.6K.
  const native = view.querySelector(':scope > ' + lampaMarkup.posterNativeVote)?.textContent?.trim();
  const count = hasCounter || !!native && !/^([0-9]([.,][0-9]+)?|10([.,]0+)?)$/.test(native);
  if (view.classList.contains(m.posterHasCount) !== count) view.classList.toggle(m.posterHasCount, count);
  if (!view.classList.contains(m.posterHasRatings)) view.classList.add(m.posterHasRatings);
}

// Render one non-breaking span per label. Repeated draws leave existing text and nodes alone.
function drawLabels(badge: HTMLElement, labels: readonly string[]) {
  const text = labels.join(' · ');
  if (badge.textContent !== text) {
    badge.replaceChildren(...labels.flatMap((label, index) => {
      const score = badge.ownerDocument.createElement('span');
      score.textContent = label;
      return index ? [' · ', score] : [score];
    }));
  }
  return text.length;
}
