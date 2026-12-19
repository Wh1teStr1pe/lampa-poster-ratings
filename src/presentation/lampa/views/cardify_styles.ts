import { lampaMarkup as l } from '../markup/lampa_markup';
import { pluginMarkers as m } from './plugin_markers';

const detail = '.' + m.detailActive;
const score = '.' + m.detailScore;
const cardify = l.cardifyControls + ':has(> ' + l.cardifyRatings + ' > ' + detail + ')';
const panel = cardify + ' > ' + l.cardifyRatings;
const probe = cardify + '[data-lpr-probe]';
const withButtons = cardify + ':where(:has(> ' + l.cardifyActions + ' > ' + l.buttons + '))';
const actions = withButtons + ' > ' + l.cardifyActions;
const reactionGroup = ' > ' + l.cardifyRatings + ' > ' + l.reactions;
const stacked = withButtons + '[data-lpr-stack] > ' + l.cardifyRatings;
const rows = withButtons + '[data-lpr-rows] > ' + l.cardifyRatings;
const short = withButtons + '[data-lpr-short] > ' + l.cardifyActions;
const measuredActions = withButtons + ':not([data-lpr-probe]) > ' + l.cardifyActions + ' > ' + l.buttons;
const closed = cardify + '[data-lpr-probe="closed"]' + reactionGroup;
const probingGroup = cardify + '[data-lpr-probe="open"]' + reactionGroup;
// Use the same layout for an actual focus change and the expanded width measurement.
const focused = ':has(' + reactionGroup + '.focus ' + l.reaction + ')';
const open = cardify + ':not([data-lpr-labels="measure"],[data-lpr-probe="closed"]):is([data-lpr-probe="open"],' + focused + ')';
const expandedPanel = open + ' > ' + l.cardifyRatings;
const group = open + reactionGroup;
const row = expandedPanel + ' > ' + detail;
const collapsed = cardify + ':not([data-lpr-probe])' + reactionGroup + ':not(.focus)';
const collapsedReaction = ':is(' + collapsed + ',' + closed + ') ' + l.reaction;

// Keep the panel together until it no longer fits beside the controls. The count
// participates in layout, regardless of which reaction leads the vote.
export const cardifyStyle = `
  /* The 4em header and 2.5em scroll inset scale with width, even on ultrawide screens. */
  ${l.cardifyBody}:has(${l.cardifyRatings} > ${detail}) { max-height:calc(94vh - 6.5em) }
  /* Lampa overlaps the mobile poster by 20vh. Cardify can remove that poster. */
  @media (max-width:480px) {
    ${cardify}:is(${l.hiddenDetailPoster} + *) { margin-top:0;top:max(-2em,calc(0px - var(--lpr-inset,0px))) }
  }
  /* Reclaim whitespace first. Only constrain the title if it still crowds the controls. */
  ${short} > * { margin-block:0 }
  ${short} ${l.detailFacts} { margin:0 0 .25em;gap:.12em .45em }
  ${short} ${l.detailFacts} > * { margin:0 }
  ${withButtons}[data-lpr-short] > ${l.cardifyRatings} > ${detail} { padding-top:0 }
  ${withButtons}[data-lpr-short] { padding-block:0 }
  ${withButtons}[data-lpr-short] > ${l.cardifyRatings} { row-gap:.15em;margin-top:.15em }
  ${withButtons}[data-lpr-short] ${l.reactions} > div { padding-block:.12em }
  ${withButtons}[data-lpr-short="title"] > ${l.cardifyActions} > ${l.detailTitle} {
    font-size:clamp(1.6em,calc(4.1em - 1.5lh),2.6em);line-height:1.08;-webkit-line-clamp:1
  }
  ${cardify} { flex-wrap:wrap;row-gap:.5em }
  ${cardify} > ${l.cardifyActions} { flex:1 0 min-content;max-width:100% }
  ${panel} { margin-left:auto;max-width:100%;min-height:var(--lpr-height,3.6em);flex-wrap:wrap;justify-content:flex-end;gap:.5em .62em }
  ${panel} > ${l.reactions} { margin:0 }
  ${collapsedReaction} { padding:0;background:none }
  ${collapsedReaction} ${l.reactionIcon} { box-sizing:content-box;padding:.5em;border-radius:50%;background:rgba(0,0,0,.3) }
  ${collapsedReaction}${l.votedReaction} ${l.reactionIcon} { background-color:rgba(255,255,255,.3) }
  ${collapsedReaction} ${l.reactionCount} { position:static;padding:0 0 0 .4em;white-space:nowrap }
  ${panel} > ${detail} { margin-left:0;flex-wrap:wrap;justify-content:flex-end;row-gap:.5em }

  /* Let the title and metadata use the same width on both sides of the focus change. */
  ${withButtons} { row-gap:0 }
  ${actions} { display:contents }
  ${actions} > :not(${l.buttons}) { flex:0 0 100%;min-width:0 }
  ${actions} > ${l.buttons} { flex:1 0 max-content }
  /* A long focused caption may consume only the space left by the icons. */
  ${measuredActions} { max-width:100% }
  ${measuredActions} ${l.actionButton}.focus { flex-shrink:1;min-width:0 }
  ${measuredActions} ${l.actionButton}.focus > span { white-space:nowrap;overflow:hidden;text-overflow:ellipsis }
  ${stacked} { flex-basis:100%;margin-top:.5em;justify-content:flex-start }
  ${stacked} > ${l.reactions} > div:first-child { padding-left:0!important }
  ${stacked} > ${detail} { flex-grow:1 }
  ${stacked} > ${detail} > ${score}:has(+ :is(${l.detailLabels})) { margin-right:auto!important }

  /* If the separate panel itself wraps, keep its last line against the same edge on focus. */
  ${rows} { align-content:space-between }
  ${rows} > ${detail} { flex-basis:100% }

  /* Keep the nodes live for late scores. Drop the label line break when the scores are hidden. */
  ${row} > ${score} { display:none!important }
  ${row}::after { content:none }
  ${row} > :is(${l.detailLabels}) { margin-top:0 }
  ${row} > ${score} + :is(${l.detailLabels}) { margin-left:0!important }

  /* On a separate panel line, keep the same baseline after removing the score boxes. */
  ${open}[data-lpr-rows]:not([data-lpr-labels="separate"]) > ${l.cardifyRatings} > ${detail}::before {
    content:"";width:0;font-size:1.45em;height:1.5em;min-height:1.12lh
  }

  /* Only the reaction group needs to compress while expanded. */
  ${expandedPanel} { column-gap:calc(.62em - .29em * var(--lpr-tight)) }
  ${group} > div { padding-inline:calc(.5em - .3em * var(--lpr-tight)) }
  ${group} ${l.reactionCount} { padding-inline:calc(.5em - .2em * var(--lpr-tight)) calc(.5em - .5em * var(--lpr-tight)) }

  /* Measure the expanded row without moving focus or changing host content. */
  ${probe}:not([data-lpr-stack]) > ${l.cardifyRatings} { width:max-content;max-width:none }
  ${probe} ${l.buttons} { flex:none;width:max-content }
  ${probe} ${l.buttons} ${l.actionButton} > span { display:block!important }
  ${closed} > div:not(:first-child) { display:none }
  ${closed} ${l.reactionCount} { font-size:1.2em;font-weight:500 }
  ${probingGroup} > div { display:block }
  ${probingGroup} ${l.reactionCount} { position:static;font-size:1.1em;font-weight:600 }
`;
