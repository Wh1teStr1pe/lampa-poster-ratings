import type { CardRatingsInput } from '../../application/use_cases/display_poster_ratings';

function scalar(value: unknown): string | number | null {
  return typeof value === 'number' || typeof value === 'string' ? value : null;
}

export function readCard(raw: unknown): CardRatingsInput | null {
  if (!raw || typeof raw !== 'object') return null;
  const data = raw as Record<string, unknown>;
  if ((!data.media_type && 'profile_path' in data) || data.profile_path || data.known_for_department || data.episode_number != null || data.season_number != null ||
      (data.media_type && data.media_type !== 'movie' && data.media_type !== 'tv')) return null;
  const type = data.media_type === 'tv' || (!data.media_type && (data.original_name || data.first_air_date || data.name)) ? 'tv' : 'movie';
  const trusted = !data.source || data.source === 'cub' || data.source === 'tmdb';
  return {
    type,
    id: scalar(data.tmdb_id ?? (trusted ? data.id : null)),
    imdb: scalar(data.imdb_rating),
    kp: scalar(data.kp_rating),
  };
}
