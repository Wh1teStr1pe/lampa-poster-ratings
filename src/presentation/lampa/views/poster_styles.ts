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
// Reserve 1.02em for padding and clearance, then the line count at the badge's
// 0.82em font and 1.1 multiline leading. The 0.8em TV tag needs a factor of 1.25.
export const badgeStyle = `
  ${poster}:not(.${m.posterHasCount}) > ${lampaMarkup.posterNativeVote} { display:none!important }
  .${m.posterBadge} {
    display:inline-block;padding:.2em .5em;background:rgba(0,0,0,.5);color:white;border-radius:1em;
    font-weight:700;line-height:1;pointer-events:none;box-sizing:border-box;white-space:normal;text-align:center;
    position:absolute;z-index:2;top:.35em;left:50%;transform:translateX(-50%);width:max-content;
    max-width:calc(100% - .7em);font-size:.82em
  }
  .${m.posterBadge} > span { display:inline-block;white-space:nowrap }
  .${m.posterBadge}.${m.compactBadge} { letter-spacing:-.06em }
  /* Android enlarges line boxes independently of em widths. Keep some of that
     growth, tightening spaces before letting complete scores move down. */
  @supports (width:1lh) {
    .${m.posterBadge} {
      font-size:clamp(.65em,calc(1.37em - .55lh),.82em);
      padding-inline:clamp(.25em,calc(1.5em - 1lh),.5em);
      word-spacing:clamp(-.1em,calc(.4em - .4lh),0px)
    }
  }
  ${cardView} { container:lpr-poster / inline-size;line-height:1 }
  ${belowRatings}, ${typeLabel} { --lpr-row:calc(1.02 + 3 * .82 * 1.1) }
  ${belowRatings} { top:calc(var(--lpr-row) * 1em)!important }
  ${typeLabel} { top:calc(var(--lpr-row) * 1.25em)!important }
  @supports (width:1lh) {
    ${belowRatings} { top:calc(var(--lpr-row) * max(1em,1lh - .2em))!important }
    ${typeLabel} { top:calc(var(--lpr-row) * 1.25 * max(1em,1lh - .2em))!important }
  }
  @container lpr-poster (width < 12.5em) or (width < 9.5lh) {
    .${m.posterBadge} { line-height:1.1 }
  }
  @container lpr-poster (min-width:9em) and (min-width:7.5lh) {
    ${belowRatings}, ${typeLabel} { --lpr-row:calc(1.02 + 2 * .82 * 1.1) }
  }
  @container lpr-poster (min-width:12.5em) and (min-width:9.5lh) {
    ${belowRatings}, ${typeLabel} { --lpr-row:1.84 }
  }
`;
