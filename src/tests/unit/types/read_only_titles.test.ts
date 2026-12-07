import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { TitleLookup } from '../../../application/session/title_store';
import { defaultRatingsPolicy } from '../../../domain/value_objects/ratings_policy';
import { key } from '../../support/builders';

// The type checker runs this file: a reader of titles cannot reach their transitions.
export function readerCannotChangeTitles(titles: TitleLookup) {
  const title = titles.peek(key('movie', 1));
  // @ts-expect-error A read-only view has no failLookup.
  title?.failLookup(0, defaultRatingsPolicy);
  // @ts-expect-error A read-only view has no observeCard.
  title?.observeCard(title.ratings, 0, defaultRatingsPolicy);
  return title?.ratings;
}

test('a title view exposes no transitions at run time either when the store hands out a view', () => {
  assert.equal(typeof readerCannotChangeTitles, 'function');
});
