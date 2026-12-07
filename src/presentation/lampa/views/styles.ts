import { displayOrder, displayedSources } from '../sources/displayed_sources';
import { lampaMarkup } from '../markup/lampa_markup';
import { pluginMarkers as m } from './plugin_markers';

const badgeStyle = '.' + m.posterHasRatings + ' > ' + lampaMarkup.posterNativeVote + '{display:none!important}' +
  '.' + m.posterBadge + '{position:absolute;z-index:2;top:.35em;right:.35em;padding:.25em .4em;' +
  'background:#171717;color:white;border-radius:.25em;font-size:.85em;line-height:1.2;white-space:nowrap;pointer-events:none}';

// Lampa's other native scores are hidden too, since the plugin's scores replace the row's ratings.
const nativeScores = Object.freeze([...lampaMarkup.detailNativeScores, ...displayOrder.map(source => displayedSources[source].nativeScore)]);

const detailStyle = nativeScores.map(native => '.' + m.detailActive + ' > .' + native).join(',') +
  '{display:none!important}' +
  '.' + m.detailScore + '{display:inline-flex;align-items:center;flex:none;white-space:nowrap;' +
  'padding:.15em .4em;border-radius:.25em;background:rgba(0,0,0,.45);color:#fff}';

export function installStyles(document: Document) {
  const style = document.createElement('style');
  style.textContent = badgeStyle + detailStyle;
  document.head.appendChild(style);
}
