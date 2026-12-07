import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readCard } from '../../../presentation/lampa/host/read_card';

test('a card maps its catalog, IDs and scores without deciding which ID is a TMDB ID', () => {
  assert.deepEqual(readCard({ source: 'other', id: 99, tmdb_id: 42, media_type: 'tv', imdb_rating: 8 }),
    { type: 'tv', tmdbId: 42, catalogId: 99, catalog: 'other', imdb: 8, kp: null });
  assert.equal(readCard({ media_type: 'person', id: 42 }), null);
});

test('a season card must not use the season ID as the series TMDB ID', () => {
  assert.equal(readCard({ id: 42, name: 'Specials', season_number: 0, air_date: '2020-03-01' }), null);
});

test('a cast card without a photo or media type cannot look up a series by the person ID', () => {
  assert.equal(readCard({ id: 42, name: 'Cast member', character: 'Lead', profile_path: null }), null);
});

test('a card without a media type but with a series field is a series', () => {
  assert.equal(readCard({ id: 5, name: 'Show' })?.type, 'tv');
  assert.equal(readCard({ id: 5, first_air_date: '2020-01-01' })?.type, 'tv');
  assert.equal(readCard({ id: 5, title: 'Film' })?.type, 'movie');
});

test('a person known for a department and an episode have no title ratings', () => {
  assert.equal(readCard({ id: 42, name: 'Actor', known_for_department: 'Acting' }), null);
  assert.equal(readCard({ id: 42, name: 'Pilot', episode_number: 1 }), null);
});

test('a card with only an original series name is a series', () => {
  assert.equal(readCard({ id: 5, original_name: 'Show' })?.type, 'tv');
});
