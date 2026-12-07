import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pushedCommitCheck, pushedCommitProblems } from '../../../../scripts/checks/pushed/pushed_commit';

const thresholds = 'src/tests/support/architecture_thresholds.ts';

// A commit over a map of paths to their text before and after it.
function commit(before: Record<string, string>, after: Record<string, string>, changes: { status: string; path: string }[]) {
  return { changes: () => changes, before: (path: string) => before[path] ?? null, after: (path: string) => after[path] ?? null, filesIn: () => Object.keys(after) };
}

test('a pushed commit is checked like a commit made with the hooks', () => {
  const rules = { [pushedCommitCheck]: '' };
  const raised = commit({ [thresholds]: 'export const maxFanOut = 14;\n' }, { ...rules, [thresholds]: 'export const maxFanOut = 15;\n', '.dependency-cruiser.cjs': '' },
    [{ status: 'M', path: thresholds }, { status: 'M', path: '.dependency-cruiser.cjs' }]);
  const problems = pushedCommitProblems('abc', 'fix: raise\n', raised);
  assert.equal(problems.length, 3);
  assert.ok(problems.every(problem => problem.startsWith('abc: ')));
  assert.match(problems.join('\n'), /Red before[\s\S]*maxFanOut: 14 -> 15[\s\S]*ADR/);
  assert.deepEqual(pushedCommitProblems('abc', 'docs: explain\n', commit({}, rules, [{ status: 'A', path: 'README.md' }])), []);
});

test('a commit made before this check existed is left to the hooks of its time', () => {
  assert.deepEqual(pushedCommitProblems('old', 'Update stuff\n', commit({}, { 'README.md': '' }, [{ status: 'A', path: 'README.md' }])), []);
});
