import type { CardRatingsInput } from '../../../application/contracts/poster_ratings';
import { displayedSources, perDisplayedSource } from '../sources/displayed_sources';

function scalar(value: unknown): string | number | null {
  return typeof value === 'number' || typeof value === 'string' ? value : null;
}

// Maps a Lampa card payload to the contract. People, seasons and episodes have no title ratings.
export function readCard(raw: unknown): CardRatingsInput | null {
  if (!raw || typeof raw !== 'object') return null;
  const data = raw as Record<string, unknown>;
  if ((!data.media_type && 'profile_path' in data) || data.profile_path || data.known_for_department || data.episode_number != null || data.season_number != null ||
      (data.media_type && data.media_type !== 'movie' && data.media_type !== 'tv')) return null;
  const type = data.media_type === 'tv' || (!data.media_type && (data.original_name || data.first_air_date || data.name)) ? 'tv' : 'movie';
  return {
    type,
    tmdbId: scalar(data.tmdb_id),
    catalogId: scalar(data.id),
    catalog: data.source ? String(data.source) : null,
    ...perDisplayedSource(source => scalar(data[displayedSources[source].cardField])),
  };
}
