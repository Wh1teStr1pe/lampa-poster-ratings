import { test } from 'node:test';
import assert from 'node:assert/strict';
import { forbiddenAdrChange } from '../../../../scripts/checks/adr/accepted_adr_changes';

const accepted = '# 0009. Share work\n\nStatus: Accepted\nDate: 2026-11-27\n\n## Decision\n\nShare work by media key.\n';
const adrs = new Set(['0018-later.md', '0019-other.md']);
const exists = (name: string) => adrs.has(name);
const change = (after: string | null, before = accepted) => forbiddenAdrChange(before, after, exists);

test('an accepted ADR may only gain a link to the ADR that amends or supersedes it', () => {
  assert.equal(change(accepted.replace('Status: Accepted', 'Status: Accepted, amended by [0018](0018-later.md)')), null);
  assert.equal(change(accepted.replace('Status: Accepted', 'Status: Superseded by [0019](0019-other.md)')), null);
  assert.match(change(accepted.replace('by media key', 'by title')) ?? '', /line 8/);
  assert.match(change(accepted + 'More.\n') ?? '', /line 9/);
});

test('a status change that names no ADR, a missing ADR or another status is rejected', () => {
  assert.match(change(accepted.replace('Status: Accepted', 'Status: Draft')) ?? '', /line 3/);
  assert.match(change(accepted.replace('Status: Accepted', 'Status: Accepted, amended')) ?? '', /names the ADR/);
  assert.match(change(accepted.replace('Status: Accepted', 'Status: Superseded by [0099](0099-missing.md)')) ?? '', /0099-missing\.md/);
});

test('a superseded ADR stays frozen, and an accepted one cannot be removed or renamed', () => {
  const superseded = accepted.replace('Status: Accepted', 'Status: Superseded by [0019](0019-other.md)');
  assert.match(change(superseded.replace('by media key', 'by title'), superseded) ?? '', /line 8/);
  assert.match(change(null) ?? '', /removed or renamed/);
});

test('a proposed or new ADR may change freely', () => {
  const proposed = accepted.replace('Status: Accepted', 'Status: Proposed');
  assert.equal(change(proposed.replace('by media key', 'by title'), proposed), null);
  assert.equal(forbiddenAdrChange(null, accepted, exists), null);
});
