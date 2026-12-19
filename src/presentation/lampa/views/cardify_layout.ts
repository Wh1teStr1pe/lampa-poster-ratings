import { lampaMarkup as l } from '../markup/lampa_markup';
import { compression } from './spacing';

export function resetCardify(controls: HTMLElement) {
  delete controls.dataset.lprRows;
  delete controls.dataset.lprStack;
  delete controls.dataset.lprShort;
  controls.style.removeProperty('--lpr-inset');
  controls.style.removeProperty('--lpr-tight');
  controls.style.removeProperty('--lpr-height');
}

export function fitCardify(controls: HTMLElement, panel: HTMLElement, buttons: HTMLElement, width: number) {
  fitPanel(controls, panel, buttons, width);
  reserveHeight(controls, panel);
  const available = window.innerHeight - 6.5 * parseFloat(getComputedStyle(controls).fontSize);
  if (controls.getBoundingClientRect().height <= available) return;
  controls.dataset.lprShort = 'gaps';
  // Reclaim the native room above the rating row before shrinking the title.
  reserveHeight(controls, panel);
  if (controls.getBoundingClientRect().height <= available) return;
  controls.dataset.lprShort = 'title';
  // Borrow at most 2em of the 2.5em scroll inset, leaving the navigation bar clear.
  const excess = controls.getBoundingClientRect().height - available;
  controls.style.setProperty('--lpr-inset', Math.max(0, excess + 1) + 'px');
}

// During the probe all action labels participate in max-content sizing. Only
// the widest one can be visible at a time. Never move Lampa's focus to measure it.
function actionWidth(buttons: HTMLElement) {
  let total = 0, widest = 0;
  for (const label of buttons.querySelectorAll<HTMLElement>(l.actionButton + ' > span')) {
    if (!label.offsetWidth) continue;
    const style = getComputedStyle(label);
    const width = label.getBoundingClientRect().width + parseFloat(style.marginLeft) + parseFloat(style.marginRight);
    total += width;
    widest = Math.max(widest, width);
  }
  return { icons: buttons.getBoundingClientRect().width - total, widest };
}

function fitPanel(controls: HTMLElement, panel: HTMLElement, buttons: HTMLElement, width: number) {
  const tightness = (value: number) => controls.style.setProperty('--lpr-tight', String(value));
  controls.dataset.lprProbe = 'closed';
  try {
    tightness(0);
    const { icons, widest } = actionWidth(buttons);
    const closed = panel.getBoundingClientRect().width;
    if (!panel.querySelector(l.reaction)) {
      if (closed + widest > width - icons) controls.dataset.lprStack = '';
      return;
    }
    controls.dataset.lprProbe = 'open';
    const full = panel.getBoundingClientRect().width;
    // Prefer a whole second line with native gaps over a crowded first line.
    if (full > width) {
      tightness(1);
      const minimum = panel.getBoundingClientRect().width;
      if (minimum <= width) tightness(compression(full, minimum, width));
      else controls.dataset.lprRows = '';
    }
    if (closed > width) controls.dataset.lprRows = '';
    // The focused caption disappears when the reaction group opens.
    if (Math.max(closed + widest, full) > width - icons) controls.dataset.lprStack = '';
  } finally {
    delete controls.dataset.lprProbe;
  }
}

function reserveHeight(controls: HTMLElement, panel: HTMLElement) {
  controls.style.removeProperty('--lpr-height');
  controls.dataset.lprProbe = 'open';
  try {
    // A single reaction can be wider collapsed than expanded at minimum spacing.
    const expanded = parseFloat(getComputedStyle(panel).height);
    controls.dataset.lprProbe = 'closed';
    const collapsed = parseFloat(getComputedStyle(panel).height);
    controls.style.setProperty('--lpr-height', Math.max(expanded, collapsed) + 'px');
  } finally {
    delete controls.dataset.lprProbe;
  }
}
