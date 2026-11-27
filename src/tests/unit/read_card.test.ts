import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readCard } from '../../presentation/lampa/read_card';

test('a foreign catalog may use its explicit TMDB ID but never its own ID for CUB', () => {
  assert.deepEqual(readCard({ source: 'other', id: 99, tmdb_id: 42, media_type: 'tv' }), { type: 'tv', id: 42, imdb: null, kp: null });
  assert.equal(readCard({ source: 'other', id: 99, imdb_rating: 8 })?.id, null);
  assert.equal(readCard({ media_type: 'person', id: 42 }), null);
});

test('a season card must not use the season ID as the series TMDB ID', () => {
  assert.equal(readCard({ id: 42, name: 'Specials', season_number: 0, air_date: '2020-03-01' }), null);
});

test('a cast card without a photo or media type cannot look up a series by the person ID', () => {
  assert.equal(readCard({ id: 42, name: 'Cast member', character: 'Lead', profile_path: null }), null);
});
