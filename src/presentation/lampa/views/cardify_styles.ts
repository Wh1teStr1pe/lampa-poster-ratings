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
    ${cardify}:is(${l.hiddenDetailPoster} + *) { margin-top:0 }
  }
  ${cardify} { flex-wrap:wrap;row-gap:.5em }
  ${cardify} > ${l.cardifyActions} { flex:1 0 min-content;max-width:100% }
  ${panel} { margin-left:auto;max-width:100%;min-height:3.6em;flex-wrap:wrap;justify-content:flex-end;gap:.5em .62em }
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
  ${cardify}[data-lpr-stack] > ${l.cardifyRatings} {
    flex-basis:100%;margin-top:.5em;min-height:var(--lpr-height,3.6em)
  }
  /* Keep the nodes live for late scores. Drop the label line break when the scores are hidden. */
  ${row} > ${score} { display:none!important }
  ${row}::after { content:none }
  ${row} > :is(${l.detailLabels}) { margin-top:0 }
  ${row} > ${score} + :is(${l.detailLabels}) { margin-left:0!important }

  /* Only the reaction group needs to compress while expanded. */
  ${expandedPanel} { column-gap:calc(.62em - .29em * var(--lpr-tight)) }
  ${group} > div { padding-inline:calc(.5em - .3em * var(--lpr-tight)) }
  ${group} ${l.reactionCount} { padding-inline:calc(.5em - .2em * var(--lpr-tight)) calc(.5em - .5em * var(--lpr-tight)) }

  /* Measure the expanded row without moving focus or changing host content. */
  ${probe}:not([data-lpr-stack]) > ${l.cardifyRatings} { width:max-content;max-width:none }
  ${probe} ${l.buttons} { flex:none;width:max-content }
  ${probe} ${l.buttons} ${l.actionButton} > span { display:none }
  ${closed} > div:not(:first-child) { display:none }
  ${closed} ${l.reactionCount} { font-size:1.2em;font-weight:500 }
  ${probingGroup} > div { display:block }
  ${probingGroup} ${l.reactionCount} { position:static;font-size:1.1em;font-weight:600 }
`;
