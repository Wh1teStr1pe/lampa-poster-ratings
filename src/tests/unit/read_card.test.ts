import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readCard } from '../../presentation/lampa/read_card';

test('a foreign catalog may use its explicit TMDB ID but never its own ID for CUB', () => {
  assert.deepEqual(readCard({ source: 'other', id: 99, tmdb_id: 42, media_type: 'tv' }), { type: 'tv', id: 42, imdb: null, kp: null });
  assert.equal(readCard({ source: 'other', id: 99, imdb_rating: 8 })?.id, null);
  assert.equal(readCard({ media_type: 'person', id: 42 }), null);
});
