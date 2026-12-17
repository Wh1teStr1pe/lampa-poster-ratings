import { test } from 'node:test';
import assert from 'node:assert/strict';
import { presentPosterBadge } from '../../../presentation/lampa/presenters/poster_badge_presenter';

test('a badge lists each available source and score together, with the card average last', () => {
  assert.deepEqual(presentPosterBadge({ imdb: '8.1', kp: '7.9' }, '8.2'), { labels: ['IMDb 8.1', 'KP 7.9', 'TMDB 8.2'] });
  assert.deepEqual(presentPosterBadge({ imdb: '8.1', kp: '7.9' }), { labels: ['IMDb 8.1', 'KP 7.9'] });
  assert.deepEqual(presentPosterBadge({ imdb: null, kp: '7.9' }), { labels: ['KP 7.9'] });
  assert.deepEqual(presentPosterBadge({ imdb: null, kp: null }), { labels: [] });
});
