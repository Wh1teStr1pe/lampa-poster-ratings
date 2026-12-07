import { test } from 'node:test';
import assert from 'node:assert/strict';
import { removes, writes } from '../../../../scripts/checks/change_set';

test('a deletion or a rename takes a path away, other changes keep it', () => {
  assert.equal(removes({ status: 'D', path: 'a.md' }, 'a.md'), true);
  assert.equal(removes({ status: 'R', path: 'b.md', previous: 'a.md' }, 'a.md'), true);
  assert.equal(removes({ status: 'R', path: 'a.md', previous: 'b.md' }, 'a.md'), false);
  assert.equal(removes({ status: 'C', path: 'b.md', previous: 'a.md' }, 'a.md'), false);
  assert.equal(removes({ status: 'M', path: 'a.md' }, 'a.md'), false);
  assert.equal(removes({ status: 'D', path: 'b.md' }, 'a.md'), false);
});

test('every change but a deletion leaves a file at its path', () => {
  assert.deepEqual(['A', 'M', 'R', 'C', 'T', 'D'].map(status => writes({ status, path: 'a.md' })), [true, true, true, true, true, false]);
});
