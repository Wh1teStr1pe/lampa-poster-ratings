import { test } from 'node:test';
import assert from 'node:assert/strict';
import { presentPosterBadge } from '../../../presentation/lampa/presenters/poster_badge_presenter';

test('a badge lists the known scores in display order, and no score gives no label', () => {
  assert.deepEqual(presentPosterBadge({ imdb: '8.1', kp: '7.9' }), { label: 'IMDb 8.1 · KP 7.9' });
  assert.deepEqual(presentPosterBadge({ imdb: null, kp: '7.9' }), { label: 'KP 7.9' });
  assert.deepEqual(presentPosterBadge({ imdb: null, kp: null }), { label: null });
});
