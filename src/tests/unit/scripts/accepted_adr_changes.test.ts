import { test } from 'node:test';
import assert from 'node:assert/strict';
import { forbiddenAdrChange } from '../../../../scripts/checks/adr/accepted_adr_changes';

const accepted = '# 0009. Share work\n\nStatus: Accepted\nDate: 2026-11-27\n\n## Decision\n\nShare work by media key.\n';

test('an accepted ADR may change only its status line', () => {
  assert.equal(forbiddenAdrChange(accepted, accepted.replace('Status: Accepted', 'Status: Accepted, amended by 0018')), null);
  assert.match(forbiddenAdrChange(accepted, accepted.replace('by media key', 'by title')) ?? '', /line 8/);
  assert.match(forbiddenAdrChange(accepted, accepted + 'More.\n') ?? '', /line 9/);
});

test('a proposed or new ADR may change freely', () => {
  const proposed = accepted.replace('Status: Accepted', 'Status: Proposed');
  assert.equal(forbiddenAdrChange(proposed, proposed.replace('by media key', 'by title')), null);
  assert.equal(forbiddenAdrChange(null, accepted), null);
});
