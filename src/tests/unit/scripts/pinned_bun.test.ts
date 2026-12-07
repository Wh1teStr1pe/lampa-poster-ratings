import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bunVersionMismatch, pinnedBunVersion } from '../../../../scripts/checks/bun/pinned_bun';

test('the pinned Bun comes from packageManager', () => {
  assert.equal(pinnedBunVersion({ packageManager: 'bun@1.3.10' }), '1.3.10');
  assert.equal(pinnedBunVersion({ packageManager: 'npm@10.0.0' }), null);
  assert.equal(pinnedBunVersion({}), null);
});

test('a different running Bun is a mismatch with a hint, the same one is not', () => {
  assert.equal(bunVersionMismatch('1.3.10', '1.3.10'), null);
  assert.match(bunVersionMismatch('1.3.10', '1.4.5') ?? '', /1\.4\.5.*1\.3\.10/);
  assert.match(bunVersionMismatch(null, '1.4.5') ?? '', /packageManager/);
});
