import type { CardRatingsInput } from '../../../application/contracts/poster_ratings';
import { lampaMarkup as lampa } from '../markup/lampa_markup';
import type { LampaHost } from './lampa_host';
import { readCard } from './read_card';

function rowResults(event: object): CardRatingsInput[] | null {
  const data = 'data' in event && event.data;
  if (!data || typeof data !== 'object' || !('results' in data) || !Array.isArray(data.results)) return null;
  const results: readonly unknown[] = data.results;
  return results.map(readCard).filter((input): input is CardRatingsInput => input?.catalogId != null || input?.tmdbId != null);
}

// A focused horizontal line already knows the titles up to More, including
// posters that Lampa will create only when the viewer moves to the right.
export function followCatalogRows(host: Pick<LampaHost, 'Listener'>, changed: () => void) {
  let selected: HTMLElement | null = null;
  let cards: readonly CardRatingsInput[] | null = null;

  function clear() {
    selected = null;
    cards = null;
    changed();
  }

  host.Listener.follow('line', event => {
    if (!event || typeof event !== 'object' || !('type' in event) || !('line' in event)) return;
    const line = event.line;
    if (!line || typeof line !== 'object' || !('html' in line) || !(line.html instanceof HTMLElement)) return;
    const row = line.html;
    if (event.type === 'destroy' && row === selected) return clear();
    if (event.type !== 'toggle' || !row.matches(lampa.catalogRow) || !row.closest(lampa.activity + '.' + lampa.activeActivity)) return;
    selected = row;
    cards = rowResults(event);
    changed();
  });

  return () => {
    if (!selected?.isConnected) {
      selected = null;
      cards = null;
      return null;
    }
    if (!selected.closest(lampa.activity + '.' + lampa.activeActivity)) return null;
    return cards ? { owner: selected, cards } : null;
  };
}
