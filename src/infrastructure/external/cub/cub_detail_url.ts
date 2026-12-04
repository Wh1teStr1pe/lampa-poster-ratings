import type { MediaKey } from '../../../domain/value_objects/media_key';

// CUB adds IMDb and Kinopoisk scores to the TMDB detail query that Lampa itself sends.
// Other query shapes are usually redirected to plain TMDB, which has no such scores.
const details = 'append_to_response=content_ratings,release_dates,external_ids,keywords,alternative_titles,images';

export function tmdbLanguage(language: unknown): string {
  return typeof language === 'string' && /^[a-z]{2}(?:[-_][a-z]{2})?$/i.test(language) ? language : 'en';
}

export function isCubHost(host: string): boolean {
  return /^[a-z0-9]+(?:[.-][a-z0-9]+)+$/i.test(host);
}

export function cubDetailUrl(host: string, apiKey: string, media: MediaKey, language: string): string {
  const imageLanguages = [language.split(/[-_]/)[0], 'en', 'null'].filter((value, index, list) => list.indexOf(value) === index);
  return 'https://tmdb.' + host + '/3/' + media.type + '/' + media.id + '?api_key=' + encodeURIComponent(apiKey) +
    '&' + details + '&include_image_language=' + imageLanguages.join(',') + '&language=' + language;
}
