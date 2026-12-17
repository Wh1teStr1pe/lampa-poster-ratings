import type { CardRatingsInput } from '../../../application/contracts/poster_ratings';
import { perDisplayedSource } from '../sources/displayed_sources';
import { readCard } from './read_card';

type FeedIndex = Map<string, CardRatingsInput | null>;

function object(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === 'object';
}

function scalarId(value: unknown): value is string | number {
  return typeof value === 'string' || typeof value === 'number';
}

export function posterFile(path: unknown) {
  return typeof path === 'string' ? path.split(/[?#]/)[0]?.split('/').pop() : undefined;
}

export function sameFeedTitle(a: CardRatingsInput, b: CardRatingsInput) {
  return a.type === b.type && a.catalog === b.catalog && String(a.catalogId) === String(b.catalogId) &&
    (a.tmdbId === b.tmdbId || (a.tmdbId != null && b.tmdbId != null && String(a.tmdbId) === String(b.tmdbId)));
}

// A trailer and a release announcement often share artwork but carry different scores.
function mergeEntry(previous: CardRatingsInput | null | undefined, input: CardRatingsInput): CardRatingsInput | null {
  if (previous === undefined) return input;
  if (!previous || !sameFeedTitle(previous, input)) return null;
  return {
    ...previous, ...perDisplayedSource(source => previous[source] ?? input[source]),
    voteAverage: previous.voteAverage ?? input.voteAverage ?? null,
  };
}

// A feed item has no card_data. Only join an image to a unique title in Lampa's own response.
function indexFeed(entries: readonly unknown[]) {
  const cards: CardRatingsInput[] = [];
  const index: FeedIndex = new Map();
  for (const entry of entries) {
    if (!object(entry) || !object(entry.data)) continue;
    const data = entry.data;
    const poster = posterFile(data.poster_path);
    const type = entry.card_type;
    if (type !== 'movie' && type !== 'tv') continue;
    if (!scalarId(entry.card_id) || (data.tmdb_id != null && !scalarId(data.tmdb_id))) continue;
    if (data.id != null && (!scalarId(data.id) || String(data.id) !== String(entry.card_id))) continue;
    const input = readCard({ ...data, id: entry.card_id, media_type: type });
    if (!input || input.catalogId === null) continue;
    cards.push(input);
    if (!poster || poster === 'img_broken.svg') continue;
    index.set(poster, mergeEntry(index.get(poster), input));
  }
  return { index, cards };
}

export interface FeedLookup {
  find(image: string | null): CardRatingsInput | null;
  all(): readonly CardRatingsInput[];
}

// Lampa enriches its response in place. Wait for the first rendered item before indexing it.
export function readFeedResponse(event: unknown): FeedLookup | null {
  if (!object(event) || !object(event.params) || typeof event.params.url !== 'string') return null;
  if (!/\/api\/feed\/all(?:[?#]|$)/.test(event.params.url) || !object(event.data) || !Array.isArray(event.data.result)) return null;
  let entries: readonly unknown[] | undefined = event.data.result;
  let index: ReturnType<typeof indexFeed> | undefined;
  function getIndex() {
    if (!index) {
      index = indexFeed(entries ?? []);
      entries = undefined;
    }
    return index;
  }
  return {
    find(image) {
      const poster = posterFile(image);
      return poster ? getIndex().index.get(poster) ?? null : null;
    },
    all: () => getIndex().cards,
  };
}
