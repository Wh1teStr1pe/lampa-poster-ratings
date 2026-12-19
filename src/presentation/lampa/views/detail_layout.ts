import { lampaMarkup as l } from '../markup/lampa_markup';
import { compression } from './spacing';
import { fitCardify, resetCardify } from './cardify_layout';
import { pluginMarkers as m } from './plugin_markers';

function reset(controls: HTMLElement) {
  delete controls.dataset.lprLabels;
  controls.style.removeProperty('--lpr-label-tight');
  resetCardify(controls);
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
  if (!panel || !buttons) return;
  fitCardify(controls, panel, buttons, width);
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
    const body = controls.closest(l.cardifyBody);
    if (body) resize.observe(body);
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
