import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createUnreadableTitles } from '../../../../application/session/unreadable_titles';
import { titleId } from '../../../support/builders';

test('a title is marked once until it is read again', () => {
  const marks = createUnreadableTitles();
  assert.equal(marks.mark(titleId('1')), true);
  assert.equal(marks.mark(titleId('1')), false);
  marks.readable(titleId('1'));
  assert.equal(marks.has(titleId('1')), false);
  assert.equal(marks.mark(titleId('1')), true);
});

test('marks are bounded and the oldest is forgotten first', () => {
  const marks = createUnreadableTitles(2);
  for (const id of ['1', '2', '3']) marks.mark(titleId(id));
  assert.deepEqual(['1', '2', '3'].map(id => marks.has(titleId(id))), [false, true, true]);
  marks.clear();
  assert.equal(marks.has(titleId('3')), false);
});
