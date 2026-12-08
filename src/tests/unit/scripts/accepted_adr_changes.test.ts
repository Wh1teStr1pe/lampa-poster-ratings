import { test } from 'node:test';
import assert from 'node:assert/strict';
import { acceptedAdrProblems, adrStatusProblem, forbiddenAdrChange } from '../../../../scripts/checks/adr/accepted_adr_changes';

const accepted = '# 0009. Share work\n\nStatus: Accepted\nDate: 2026-11-27\n\n## Decision\n\nShare work by media key.\n';
const adrs = new Set(['0018-later.md', '0019-other.md']);
// The linked ADRs exist and the change edits them, unless a test says otherwise.
const records = { exists: (name: string) => adrs.has(name), recorded: (name: string) => adrs.has(name), explained: false };
const change = (after: string | null, before = accepted) => forbiddenAdrChange(before, after, records);

test('an accepted ADR may only gain a link to the ADR that amends or supersedes it', () => {
  assert.equal(change(accepted.replace('Status: Accepted', 'Status: Accepted, amended by [0018](0018-later.md)')), null);
  assert.equal(change(accepted.replace('Status: Accepted', 'Status: Superseded by [0019](0019-other.md)')), null);
  assert.match(change(accepted.replace('by media key', 'by title')) ?? '', /line 8/);
  assert.match(change(accepted + 'More.\n') ?? '', /line 9/);
});

test('a status gains links and the words that join them, and no other text', () => {
  const status = (line: string) => change(accepted.replace('Status: Accepted', line));
  assert.equal(status('Status: Accepted, amended by [0018](0018-later.md) and [0019](0019-other.md)'), null);
  assert.equal(status('Status: Accepted, amended by [0018](0018-later.md), then by [0019](0019-other.md)'), null);
  for (const line of [
    'Status: Accepted; the delay is now 5 s, see [0018](0018-later.md)',
    'Status: Accepted, amended by [0018](0018-later.md): presentation may import the domain',
    'Status: Accepted, amended by [0018](0019-other.md)',
    'Status: Superseded by [0019](0019-other.md), and the delay is 5 s',
  ]) assert.match(status(line) ?? '', /only gain/, line);
});

test('a linked ADR is added or edited by the change, or an ADR the change records names this one', () => {
  const amended = accepted.replace('Status: Accepted', 'Status: Accepted, amended by [0018](0018-later.md)');
  const untouched = { ...records, recorded: () => false };
  assert.match(forbiddenAdrChange(accepted, amended, untouched) ?? '', /0018-later\.md, but the change neither adds nor edits it/);
  assert.equal(forbiddenAdrChange(accepted, amended, { ...untouched, explained: true }), null);
});

test('a status change that names no ADR, a missing ADR or another status is rejected', () => {
  assert.match(change(accepted.replace('Status: Accepted', 'Status: Draft')) ?? '', /line 3/);
  assert.match(change(accepted.replace('Status: Accepted', 'Status: Accepted, amended')) ?? '', /only gain/);
  assert.match(change(accepted.replace('Status: Accepted', 'Status: Superseded by [0099](0099-missing.md)')) ?? '', /0099-missing\.md/);
});

test('a status line cannot turn into text, text cannot turn into a status, and a status keeps its text', () => {
  assert.match(change(accepted.replace('Status: Accepted', 'Decided.')) ?? '', /line 3 .*new ADR/);
  assert.match(change(accepted.replace('Share work by media key.', 'Status: Superseded by [0019](0019-other.md)')) ?? '', /line 8 .*new ADR/);
  assert.match(change(accepted.replace('Status: Accepted', 'Status: Proposed, amended by [0018](0018-later.md)')) ?? '', /only gain/);
  assert.match(change(accepted.replace('Status: Accepted', 'Status: Superseded by [0019](notes) and [0018](0018-later.md)')) ?? '', /only gain/);
});

test('a note must link an ADR the status did not name before', () => {
  const amended = accepted.replace('Status: Accepted', 'Status: Accepted, amended by [0018](0018-later.md)');
  assert.match(change(amended.replace('(0018-later.md)', '(0018-later.md) again'), amended) ?? '', /only gain/);
  assert.match(change(amended.replace('(0018-later.md)', '(0018-later.md) and [0018](0018-later.md)'), amended) ?? '', /names the ADR/);
});

test('a line added after the last line of an ADR without a final newline is a change', () => {
  const unterminated = accepted.replace(/\n$/, '');
  assert.match(change(unterminated + '\nMore.', unterminated) ?? '', /line 9/);
});

test('a superseded ADR stays frozen, and an accepted one cannot be removed or renamed', () => {
  const superseded = accepted.replace('Status: Accepted', 'Status: Superseded by [0019](0019-other.md)');
  assert.match(change(superseded.replace('by media key', 'by title'), superseded) ?? '', /line 8/);
  assert.match(change(null) ?? '', /removed or renamed/);
});

test('a proposed or new ADR may change freely', () => {
  const proposed = accepted.replace('Status: Accepted', 'Status: Proposed');
  assert.equal(change(proposed.replace('by media key', 'by title'), proposed), null);
  assert.equal(forbiddenAdrChange(null, accepted, records), null);
});

test('an ADR has exactly one status line in the documented form', () => {
  for (const status of ['Proposed', 'Accepted', 'Accepted, amended by [0018](0018-later.md)', 'Superseded by [0019](0019-other.md)']) {
    assert.equal(adrStatusProblem(accepted.replace('Status: Accepted', 'Status: ' + status)), null, status);
  }
  for (const text of [
    accepted.replace('Status: Accepted', '**Status:** Accepted'), accepted.replace('Status: Accepted', 'Status: accepted'),
    accepted.replace('Status: Accepted', 'Status: Draft'), accepted.replace('Status: Accepted\n', ''),
    accepted + 'Status: Accepted\n', accepted.replace('Status: Accepted', 'Status: Superseded by 0019'),
  ]) assert.match(adrStatusProblem(text) ?? '', /status/i, text);
});

test('an ADR whose status is written differently is still settled', () => {
  for (const status of ['status: accepted', '**Status:** Accepted', 'Status: superseded by 0019']) {
    const before = accepted.replace('Status: Accepted', status);
    assert.match(change(before.replace('by media key', 'by title'), before) ?? '', /line 8/, status);
  }
});

// A change set over a map of paths to their text before and after the change.
function changeSet(before: Record<string, string>, after: Record<string, string>, changes: { status: string; path: string; previous?: string }[]) {
  return {
    changes: () => changes,
    before: (path: string) => before[path] ?? null,
    after: (path: string) => after[path] ?? null,
    filesIn: () => Object.keys(after),
  };
}

test('a new or changed ADR needs a valid status, the README and a proposed body do not', () => {
  const proposed = accepted.replace('Status: Accepted', 'Status: Proposed');
  const added = changeSet({}, { 'docs/adr/0031-x.md': accepted.replace('Status: Accepted', 'Status: accepted'), 'docs/adr/README.md': '# ADRs\n' },
    [{ status: 'A', path: 'docs/adr/0031-x.md' }, { status: 'M', path: 'docs/adr/README.md' }]);
  assert.deepEqual(acceptedAdrProblems(added).map(problem => problem.split(':')[0]), ['docs/adr/0031-x.md']);
  const edited = changeSet({ 'docs/adr/0031-x.md': proposed }, { 'docs/adr/0031-x.md': proposed.replace('by media key', 'by title') },
    [{ status: 'M', path: 'docs/adr/0031-x.md' }]);
  assert.deepEqual(acceptedAdrProblems(edited), []);
});

test('a status links an ADR the commit edits, or the commit records an ADR that names the amended one', () => {
  const amended = accepted.replace('Status: Accepted', 'Status: Accepted, amended by [0018](0018-later.md)');
  const unrelated = changeSet({ 'docs/adr/0009-x.md': accepted, 'docs/adr/0018-later.md': '# 0018\n\nStatus: Accepted\n' },
    { 'docs/adr/0009-x.md': amended, 'docs/adr/0018-later.md': '# 0018\n\nStatus: Accepted\n', 'docs/adr/0020-z.md': '# 0020. Z\n\nStatus: Proposed\n\nNothing about it.\n' },
    [{ status: 'M', path: 'docs/adr/0009-x.md' }, { status: 'A', path: 'docs/adr/0020-z.md' }]);
  assert.match(acceptedAdrProblems(unrelated).join('\n'), /0009-x\.md: .*neither adds nor edits/);
  const naming = changeSet({ 'docs/adr/0009-x.md': accepted }, { 'docs/adr/0009-x.md': amended, 'docs/adr/0018-later.md': '# 0018\n\nStatus: Accepted\n',
    'docs/adr/0020-z.md': '# 0020. Z\n\nStatus: Proposed\n\nADR 0009 changes.\n' },
    [{ status: 'M', path: 'docs/adr/0009-x.md' }, { status: 'A', path: 'docs/adr/0020-z.md' }]);
  assert.deepEqual(acceptedAdrProblems(naming), []);
});

test('a renamed accepted ADR is reported under its committed name', () => {
  const renamed = changeSet({ 'docs/adr/0001-x.md': accepted }, { 'docs/adr/0001-y.md': accepted },
    [{ status: 'R', path: 'docs/adr/0001-y.md', previous: 'docs/adr/0001-x.md' }]);
  assert.deepEqual(acceptedAdrProblems(renamed), ['docs/adr/0001-x.md: an accepted ADR cannot be removed or renamed; supersede it with a new ADR']);
});

test('removing the last lines of an accepted ADR is a change', () => {
  assert.match(change(accepted.replace('Share work by media key.\n', '')) ?? '', /line 8/);
  assert.match(change(accepted.slice(0, accepted.indexOf('## Decision'))) ?? '', /line 6/);
  // Every line left matches; only the lost tail differs.
  assert.match(change(accepted.slice(0, accepted.lastIndexOf('Share') - 1)) ?? '', /line 8/);
});
