import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createUnreadableTitles } from '../../../../application/session/unreadable_titles';

test('a title is marked once until it is read again', () => {
  const marks = createUnreadableTitles();
  assert.equal(marks.mark('a'), true);
  assert.equal(marks.mark('a'), false);
  marks.readable('a');
  assert.equal(marks.has('a'), false);
  assert.equal(marks.mark('a'), true);
});

test('marks are bounded and the oldest is forgotten first', () => {
  const marks = createUnreadableTitles(2);
  for (const id of ['a', 'b', 'c']) marks.mark(id);
  assert.deepEqual(['a', 'b', 'c'].map(id => marks.has(id)), [false, true, true]);
  marks.clear();
  assert.equal(marks.has('c'), false);
});
