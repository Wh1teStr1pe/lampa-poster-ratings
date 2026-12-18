import mark from '../../../../assets/brand/mark.svg' with { type: 'text' };
import { channelName } from './extension_name';

// The standalone favicon follows the OS. Inline SVG must inherit Lampa's focus color.
export const extensionIcon = mark.trim().replace(/<style>.*?<\/style>/, '');

// Installed entries have a plain text name and URL. Leave the host's label and status intact.
export function showExtensionIcon(label: HTMLElement, url: string) {
  try {
    const icon = label.querySelector('svg.ratemify-mark');
    if (!channelName(url)) {
      icon?.remove();
    } else if (!icon) {
      label.insertAdjacentHTML('afterbegin', extensionIcon);
    }
  } catch { /* Optional artwork must never stop discovery of other cards. */ }
}
