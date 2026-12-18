import { cardifyStyle } from './cardify_styles';
import { displayOrder, displayedSources } from '../sources/displayed_sources';
import { lampaMarkup } from '../markup/lampa_markup';
import { pluginMarkers as m } from './plugin_markers';

const poster = '.' + m.posterHasRatings;
const icons = poster + ' > ' + lampaMarkup.posterIcons;
// On wide cards Lampa places episode progress at the top instead of the bottom.
const wideProgress = lampaMarkup.widePoster + ' ' + poster + ' > ' + lampaMarkup.watched;
const belowRatings = icons + ', ' + wideProgress;
const cardView = lampaMarkup.poster + ' ' + lampaMarkup.posterRatings;
const typeLabel = cardView + ' > ' + lampaMarkup.posterType;

// Keep the native vote's proportions with a smaller font for three labelled scores.
// Reserve the same space on equally wide posters, even before scores arrive.
// Each extra line takes 0.82em. The TV tag uses 0.8em, so scale its offset by 1.25.
const badgeStyle = `
  ${poster}:not(.${m.posterHasCount}) > ${lampaMarkup.posterNativeVote} { display:none!important }
  .${m.posterBadge} {
    display:inline-block;padding:.2em .5em;background:rgba(0,0,0,.5);color:white;border-radius:1em;
    font-weight:700;line-height:1;pointer-events:none;box-sizing:border-box;white-space:normal;text-align:center;
    position:absolute;z-index:2;top:.35em;left:50%;transform:translateX(-50%);width:max-content;
    max-width:calc(100% - .7em);font-size:.82em
  }
  .${m.posterBadge} > span { white-space:nowrap }
  .${m.posterBadge}.${m.compactBadge} { letter-spacing:-.06em }
  ${cardView} { container:lpr-poster / inline-size }
  ${belowRatings}, ${typeLabel} { --lpr-row:3.48 }
  ${belowRatings} { top:calc(var(--lpr-row) * 1em)!important }
  ${typeLabel} { top:calc(var(--lpr-row) * 1.25em)!important }
  @container lpr-poster (min-width:9em) {
    ${belowRatings}, ${typeLabel} { --lpr-row:2.66 }
  }
  @container lpr-poster (min-width:12.5em) {
    ${belowRatings}, ${typeLabel} { --lpr-row:1.84 }
  }
`;

// Lampa's other native scores are hidden too, since the plugin's scores replace the row's ratings.
const nativeScores = Object.freeze([...lampaMarkup.detailNativeScores, ...displayOrder.map(source => displayedSources[source].nativeScore)]);

const detail = '.' + m.detailActive;
const score = '.' + m.detailScore;
// Lampa sets an important 1em margin on every item. Group the scores more tightly,
// keeping the age label's own spacing between groups.
const constrained = lampaMarkup.detailControls + '[data-lpr-labels] ' + detail;
const separate = lampaMarkup.detailControls + '[data-lpr-labels="separate"] ' + detail;
const detailStyle = `
  ${nativeScores.map(native => detail + ' > .' + native).join(',')} { display:none!important }
  ${score} > div:last-child { display:block }
  ${score} > div:first-child { width:auto;min-width:1.8em;white-space:nowrap }
  ${detail} > ${score} { margin-right:0!important }
  ${detail} > ${score} + ${score} { margin-left:.45em!important }
  ${detail} > ${score} + :is(${lampaMarkup.detailLabels}) { margin-left:1em!important }
  ${lampaMarkup.detailControls}:has(${detail}) { min-width:0 }
  ${lampaMarkup.detailControls}[data-lpr-labels="measure"] ${detail} { width:max-content;flex:none }
  ${constrained} > ${score} > div:last-child { padding-inline:calc(.5em - .1em * var(--lpr-label-tight,0)) }
  ${constrained} > :last-child { margin-right:0!important }
  ${constrained} > ${score} + ${score} { margin-left:calc(.45em - .22em * var(--lpr-label-tight,0))!important }
  ${constrained} > ${score} + :is(${lampaMarkup.detailLabels}) { margin-left:calc(1em - .53em * var(--lpr-label-tight,0))!important }
  ${constrained} > :not(${score}):has(+ ${lampaMarkup.status}) { margin-right:calc(1em - .53em * var(--lpr-label-tight,0))!important }

  /* Keep the native labels together below the scores when even the smallest gaps cannot fit. */
  ${separate} { flex-wrap:wrap;row-gap:0!important;max-width:100% }
  ${separate}::after { content:"";order:1;flex:0 0 100%;height:0 }
  ${separate} > :is(${lampaMarkup.detailLabels}) { order:2;margin-top:.5em }
  ${separate} > ${score} + :is(${lampaMarkup.detailLabels}) { margin-left:0!important }
  ${separate} > ${lampaMarkup.status} { white-space:normal;overflow-wrap:anywhere;max-width:calc(100% - 5em) }
`;

// Match the native feed label's line height, vertical padding and corner radius.
const feedStyle = `
  .${m.feedMetadata} + ${lampaMarkup.feedInfo} { display:none!important }
  .${m.feedMetadata} { font-size:1.3em;opacity:.5;margin-top:.7em }
  ${lampaMarkup.feedMini} .${m.feedMetadata} { font-size:1.1em }
  ${lampaMarkup.feedHeader}:has(> .${m.feedRow}) { container:lpr-feed / inline-size }
  .${m.feedRow} { --lpr-feed-gap:.65em;display:flex;align-items:center;gap:var(--lpr-feed-gap);margin-right:var(--lpr-feed-gap) }
  .${m.feedRow} > .${m.feedScore} { margin:0;font-size:1.1em;line-height:1;white-space:nowrap;flex-shrink:0 }
  .${m.feedRow} > .${m.feedScore} > div:first-child {
    width:auto;height:auto;min-width:1.8em;padding:.3em .32em;border-radius:inherit
  }
  .${m.feedRow} > .${m.feedScore} > div:last-child { display:block;font-size:inherit }
  @container lpr-feed (max-width:56em) {
    .${m.feedRow} > .${m.feedScore} > div:first-child { min-width:1.55em;padding-inline:.15em }
    .${m.feedRow} > .${m.feedScore} > div:last-child { padding-inline:.25em }
  }
`;

// Use the full sidebar width below the poster. Shrink the row only on narrow screens.
const torrentStyle = `
  .${m.torrentActive} { flex-wrap:wrap;margin-bottom:1.35em }
  .${m.torrentActive} ${lampaMarkup.torrentVote} { display:none!important }
  .${m.torrentRow} { display:flex;align-items:center;width:100%;margin-top:1em;flex-wrap:wrap;row-gap:.45em }
  @supports (font-size:1cqi) {
    .${m.torrentActive} { container-type:inline-size }
    .${m.torrentRow} { font-size:min(1em,5.1cqi) }
  }
`;

// Match multiline settings text. Offset the extra half-leading above and below
// so a single-line title keeps the native row height and gap to its value.
const settingsStyle = `
  /* Glass inverts static icons. This one already uses the focused text color. */
  body.glass--style .settings-folder[data-component="poster_ratings"].focus > .settings-folder__icon {
    filter:none
  }
  ${lampaMarkup.extensionName} > svg.ratemify-mark {
    width:1.12em;height:1em;vertical-align:-.13em;margin-right:.32em;pointer-events:none
  }
  .settings-param[data-name^="poster_ratings_"] > .settings-param__name {
    text-wrap:balance;line-height:1.4;margin-top:-.2em;margin-bottom:.2em
  }
  .settings-param--button[data-name^="poster_ratings_"] > .settings-param__name { margin-bottom:-.2em }
`;

export function installStyles(document: Document) {
  const style = document.createElement('style');
  style.textContent = badgeStyle + detailStyle + cardifyStyle + feedStyle + torrentStyle + settingsStyle;
  document.head.appendChild(style);
}
