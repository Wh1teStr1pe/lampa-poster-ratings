import { test } from 'node:test';
import assert from 'node:assert/strict';
import { commitMessageProblems } from '../../../../scripts/checks/commit_message/commit_message';

const ok = (message: string) => assert.deepEqual(commitMessageProblems(message), [], message);
const rejected = (message: string, reason: RegExp) =>
  assert.match(commitMessageProblems(message).join('\n'), reason, message);

test('the subject follows Conventional Commits', () => {
  for (const subject of ['docs: explain the cache', 'refactor(session)!: split the store', 'build(deps): pin Bun']) ok(subject + '\n');
  for (const subject of ['Update stuff', 'feature: add x', 'docs:missing space', 'fix(Scope): upper case scope']) rejected(subject + '\n', /Conventional Commits/);
});

test('a feature or fix states its red test or why there is none', () => {
  ok('fix: keep scores\n\nRed before: "keeps scores" failed with null.\n');
  ok('feat(cache)!: add a source\n\nNo test: the host offers no observable effect.\n');
  rejected('fix: keep scores\n\nThe cache kept nothing.\n', /Red before/);
  rejected('fix: keep scores\n# Red before: only in a comment\n', /Red before/);
});

test('the message starts with its subject, because git keeps comments of a -m message', () => {
  rejected('# not conventional at all\ndocs: explain\n', /starts with a comment/);
  ok('\ndocs: explain\n# Please enter the commit message\n');
});

test('only the subjects git writes itself pass unchecked', () => {
  for (const subject of ["Merge branch 'main' into feature", 'Merge pull request #3 from a/b', 'Revert "feat: add x"', 'fixup! fix: keep scores', 'squash! docs: explain']) ok(subject + '\n');
  for (const subject of ['Revert whatever I like', 'Merge everything', 'fixup! anything']) rejected(subject + '\n', /Conventional Commits/);
});

test('the message is English', () => {
  rejected('docs: \u041E\u0431\u043D\u043E\u0432\u0438\u0442\u044C\n', /English.*1:7/);
  ok('docs: explain\n# \u043A\u043E\u043C\u043C\u0435\u043D\u0442\u0430\u0440\u0438\u0439\n');
});
