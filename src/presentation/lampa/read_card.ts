import { mediaKey, score } from '../../domain/value_objects/ratings';

export function readCard(raw: unknown) {
  if (!raw || typeof raw !== 'object') return null;
  const data = raw as Record<string, unknown>;
  if (data.profile_path || data.known_for_department || data.episode_number != null ||
      (data.media_type && data.media_type !== 'movie' && data.media_type !== 'tv')) return null;
  const type = data.media_type === 'tv' || (!data.media_type && (data.original_name || data.first_air_date || data.name)) ? 'tv' : 'movie';
  const trusted = !data.source || data.source === 'cub' || data.source === 'tmdb';
  return {
    media: mediaKey(type, data.tmdb_id ?? (trusted ? data.id : null)),
    direct: { imdb: score(data.imdb_rating), kp: score(data.kp_rating) },
  };
}
