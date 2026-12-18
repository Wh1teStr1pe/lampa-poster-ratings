import { lampaMarkup as l } from '../markup/lampa_markup';
import { pluginMarkers as m } from './plugin_markers';

function reset(controls: HTMLElement) {
  delete controls.dataset.lprLabels;
  controls.style.removeProperty('--lpr-label-tight');
  delete controls.dataset.lprFit;
  controls.style.removeProperty('--lpr-tight');
  controls.style.removeProperty('--lpr-height');
}

// Account for rounding across multiple gaps without shrinking the text.
function compression(full: number, minimum: number, available: number) {
  return Math.min(1, (full - available + 1) / (full - minimum));
}

// Fit the score line independently of reaction focus, including when reactions are disabled.
function fitLabels(controls: HTMLElement, row: HTMLElement, available: number) {
  controls.dataset.lprLabels = 'measure';
  const full = row.getBoundingClientRect().width;
  if (full <= available) {
    delete controls.dataset.lprLabels;
    return;
  }
  controls.style.setProperty('--lpr-label-tight', '1');
  const minimum = row.getBoundingClientRect().width;
  if (minimum > available) {
    controls.dataset.lprLabels = 'separate';
    return;
  }
  controls.dataset.lprLabels = 'compact';
  controls.style.setProperty('--lpr-label-tight', String(compression(full, minimum, available)));
}

function fit(controls: HTMLElement) {
  reset(controls);
  const row = controls.querySelector<HTMLElement>('.' + m.detailActive);
  if (!row) return;
  const style = getComputedStyle(controls);
  const width = controls.getBoundingClientRect().width - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
  fitLabels(controls, row, width);
  const panel = controls.querySelector<HTMLElement>(l.cardifyRatings);
  const buttons = controls.querySelector<HTMLElement>(l.buttons);
  if (panel && buttons && panel.querySelector(l.reaction)) fitPanel(controls, panel, buttons, width);
}

function fitPanel(controls: HTMLElement, panel: HTMLElement, buttons: HTMLElement, width: number) {
  const tightness = (value: number) => controls.style.setProperty('--lpr-tight', String(value));
  controls.dataset.lprProbe = 'closed';
  try {
    controls.dataset.lprFit = 'inline';
    tightness(0);
    const available = width - buttons.getBoundingClientRect().width;
    const closedFits = panel.getBoundingClientRect().width <= available;
    controls.dataset.lprProbe = 'open';
    if (closedFits) {
      const full = panel.getBoundingClientRect().width;
      if (full <= available) return;
      tightness(1);
      const minimum = panel.getBoundingClientRect().width;
      if (minimum <= available) {
        tightness(compression(full, minimum, available));
        return;
      }
      controls.dataset.lprFit = 'hide';
      if (panel.getBoundingClientRect().width <= available) return;
    }
    controls.dataset.lprFit = 'stack';
    tightness(1);
    // A single reaction can be wider collapsed than expanded at minimum spacing.
    const expanded = parseFloat(getComputedStyle(panel).height);
    controls.dataset.lprProbe = 'closed';
    const collapsed = parseFloat(getComputedStyle(panel).height);
    controls.style.setProperty('--lpr-height', Math.max(expanded, collapsed) + 'px');
  } finally {
    delete controls.dataset.lprProbe;
  }
}

// A detail header owns its observers only while bound. Focus switches use CSS alone.
export function createDetailLayout() {
  const active = new WeakMap<HTMLElement, { controls: HTMLElement; dispose(): void }>();
  function watch(header: HTMLElement) {
    const controls = header.querySelector<HTMLElement>(l.detailControls);
    if (active.get(header)?.controls === controls) return;
    detach(header);
    if (!controls) return;
    const measure = () => fit(controls);
    // Fitting can change the observed height. Finish resize delivery before laying out the row.
    let frame = 0;
    const resize = new ResizeObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(measure);
    });
    const content = new MutationObserver(measure);
    resize.observe(controls);
    content.observe(controls, { childList: true, characterData: true, subtree: true });
    const dispose = () => {
      resize.disconnect();
      cancelAnimationFrame(frame);
      content.disconnect();
      reset(controls);
    };
    active.set(header, { controls, dispose });
    measure();
  }
  function detach(header: HTMLElement) {
    active.get(header)?.dispose();
    active.delete(header);
  }
  return { watch, detach };
}
