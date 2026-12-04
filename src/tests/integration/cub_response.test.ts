import assert from 'node:assert/strict';
import { test } from 'node:test';
import { cubRatings, type CubRequest } from '../../infrastructure/external/cub/ratings_source';

const cubRatingsOf = (domain: () => string, apiKey: () => string, language: () => unknown, createRequest: () => CubRequest) =>
  cubRatings({ domain, apiKey, language, createRequest });
import type { MediaKey } from '../../domain/value_objects/media_key';

function lookup(payload: unknown) {
  const source = cubRatingsOf(() => 'cub.example', () => 'test', () => 'ru', () => ({
    native(_url, success) { success(payload); },
  }));
  return source.fetch({ type: 'movie', id: '42' });
}

function requestedUrl(language: unknown, media: MediaKey = { type: 'movie', id: '42' }) {
  let url = '';
  const source = cubRatingsOf(() => 'cub.example', () => 'k y', () => language, () => ({
    native(target, success) { url = target; success({ id: media.id }); },
  }));
  return source.fetch(media).then(() => url);
}

const details = 'append_to_response=content_ratings,release_dates,external_ids,keywords,alternative_titles,images';

test('CUB is asked with the detail query that Lampa sends for the same title', async () => {
  assert.equal(await requestedUrl('ru'),
    'https://tmdb.cub.example/3/movie/42?api_key=k%20y&' + details + '&include_image_language=ru,en,null&language=ru');
  assert.equal(await requestedUrl('pt-BR', { type: 'tv', id: '7' }),
    'https://tmdb.cub.example/3/tv/7?api_key=k%20y&' + details + '&include_image_language=pt,en,null&language=pt-BR');
  assert.equal(await requestedUrl('en'),
    'https://tmdb.cub.example/3/movie/42?api_key=k%20y&' + details + '&include_image_language=en,null&language=en');
});

test('CUB falls back to English for a missing or malformed TMDB language', async () => {
  for (const language of ['', null, 'ru&x=1', 42]) {
    assert.match(await requestedUrl(language), /&include_image_language=en,null&language=en$/);
  }
});

test('CUB rejects malformed or different IDs even if coercion would match the movie', async () => {
  for (const id of [[42], {}, null, false, 43, '042']) {
    await assert.rejects(lookup({ id, imdb_rating: 9 }), { name: 'RatingsSourceError', kind: 'mismatch' });
  }
  for (const payload of [null, 'text', { imdb_rating: 9 }]) {
    await assert.rejects(lookup(payload), { name: 'RatingsSourceError', kind: 'malformed' });
  }
});

test('CUB reports a missing host, a host failure and a thrown request as typed failures', async () => {
  const fetch = (domain: string, request: Partial<CubRequest>) =>
    cubRatingsOf(() => domain, () => 'test', () => 'ru', () => ({ native() {}, ...request })).fetch({ type: 'movie', id: '42' });
  await assert.rejects(fetch('', {}), { kind: 'not_configured' });
  await assert.rejects(fetch('cub.example', { native(_url, _success, failure) { failure(); } }), { kind: 'transport' });
  await assert.rejects(fetch('cub.example', { native() { throw new Error('bridge'); } }), { kind: 'transport' });
  const failingHost = cubRatingsOf(() => 'cub.example', () => 'test', () => 'ru', () => { throw new TypeError('Reguest is not a constructor'); });
  await assert.rejects(failingHost.fetch({ type: 'movie', id: '42' }), { name: 'RatingsSourceError', kind: 'transport' });
  const missingDomain = cubRatingsOf(() => { throw new TypeError('no manifest'); }, () => 'test', () => 'ru', () => ({ native() {} }));
  await assert.rejects(missingDomain.fetch({ type: 'movie', id: '42' }), { name: 'RatingsSourceError', kind: 'not_configured' });
  const missingLanguage = cubRatingsOf(() => 'cub.example', () => 'test', () => { throw new TypeError('no storage'); }, () => ({ native() {} }));
  await assert.rejects(missingLanguage.fetch({ type: 'movie', id: '42' }), { name: 'RatingsSourceError', kind: 'not_configured' });
});

test('CUB accepts matching string and number IDs and distinguishes missing scores from failures', async () => {
  assert.deepEqual(await lookup({ id: 42, kp_rating: 8 }), { imdb: null, kp: '8.0' });
  assert.deepEqual(await lookup({ id: '42' }), { imdb: null, kp: null });
});

test('a plain TMDB response without rating fields is a lookup with no scores', async () => {
  assert.deepEqual(await lookup({ id: 42, title: 'Plain TMDB', vote_average: 7.1 }), { imdb: null, kp: null });
});
