import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { createPreloadRatings } from '../../../application/use_cases/ratings/preload_ratings';
import type { TrackDependencies } from '../../../application/use_cases/ratings/track_dependencies';
import type { MediaKey } from '../../../domain/value_objects/media_key';

// A consumer waiting for a terminal callback must handle refusal explicitly.
function requiresCompletion(media: MediaKey, track: TrackDependencies['refresh'], preload: Parameters<typeof createPreloadRatings>[2]) {
  const consume = () => {};
  // @ts-expect-error Without a refusal path a tracking would stay pending.
  track(media, consume, undefined);
  // @ts-expect-error Without a refusal path a preload worker would wait forever.
  preload(media, consume, () => 'background');
  // @ts-expect-error Only a mounted view can hold a key through the visibility delay.
  preload.hold?.(media);
  // @ts-expect-error Joining a running lookup ahead of a read belongs to list replacement.
  track.joinRunning?.(media, consume);
}

test('the type checker restricts waiting consumers to their own roles and requires refusal handling', () => {
  assert.equal(typeof requiresCompletion, 'function');
});
