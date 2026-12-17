import type { CardRatingsInput } from '../../../application/contracts/poster_ratings';
import { lampaMarkup as markup } from '../markup/lampa_markup';
import type { LampaHost } from './lampa_host';
import { sameFeedTitle } from './feed_index';
import { createFeedSnapshots } from './feed_snapshots';
import { readCard } from './read_card';

export interface FeedCard {
  readonly input: CardRatingsInput | null;
  readonly metadata: string;
  readonly info: HTMLElement | null;
}

// The original info node stays intact. Only recognized score suffixes move into the badge.
function feedMetadata(info: HTMLElement | null) {
  const parts = (info?.textContent ?? '').split(' / ');
  const metadata: string[] = [];
  let imdb: string | null = null;
  let kp: string | null = null;
  for (const part of parts) {
    const score = /^(IMDB|KP) (\d+(?:[.,]\d+)?)$/i.exec(part);
    if (!score) metadata.push(part);
    else if (score[1]?.toUpperCase() === 'IMDB') imdb = score[2]!;
    else kp = score[2]!;
  }
  return { text: metadata.join(' / '), imdb, kp };
}

export function followFeedCards(host: Pick<LampaHost, 'Listener'>, document: Document, refresh: () => void) {
  const snapshots = createFeedSnapshots(host, document, refresh);
  const owners = new WeakMap<Element, { text: string | null; card: CardRatingsInput }>();

  function read(item: HTMLElement): FeedCard {
    const info = item.querySelector<HTMLElement>(markup.feedInfo);
    const card = snapshots.find(item, info);
    const { imdb, kp, text } = feedMetadata(info);
    // A recycled item can receive new artwork before its old inline scores
    // are replaced. Keep that metadata associated with its original title.
    if (info) {
      const previous = owners.get(info);
      if (previous && previous.text === info.textContent && (!card || !sameFeedTitle(previous.card, card))) {
        return { input: card, metadata: text, info };
      }
      if (card) owners.set(info, { text: info.textContent, card });
    }
    const input = card ? { ...card, inline: { imdb, kp } }
      : imdb || kp ? readCard({ imdb_rating: imdb, kp_rating: kp }) : null;
    return { input, metadata: text, info };
  }

  return { read, current: snapshots.current.bind(snapshots) };
}
