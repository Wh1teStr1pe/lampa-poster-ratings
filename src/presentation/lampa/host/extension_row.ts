import { lampaMarkup as lampa } from '../markup/lampa_markup';

export const extensionTargets = [lampa.extension, lampa.extensionName, lampa.extensionDescription].join(', ');
export type ExtensionChanged = (label: HTMLElement, url: string) => void;

// Lampa writes the name and URL after mounting, and can recycle either field.
export function extensionRow(item: Element | null, changed?: ExtensionChanged) {
  if (!item || !changed) return;
  const label = item.querySelector<HTMLElement>(':scope > ' + lampa.extensionName);
  if (!label) return;
  const description = item.querySelector(':scope > ' + lampa.extensionDescription);
  changed(label, description?.textContent ?? '');
}
