import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const rules = {
  subject: fileURLToPath(new URL('../../../../scripts/commit-message/conventional_subject.sh', import.meta.url)),
  evidence: fileURLToPath(new URL('../../../../scripts/commit-message/tdd_evidence.sh', import.meta.url)),
};

function check(message: string, rule: keyof typeof rules) {
  const directory = mkdtempSync(join(tmpdir(), 'commit-message-'));
  try {
    const file = join(directory, 'COMMIT_EDITMSG');
    writeFileSync(file, message);
    const result = spawnSync('sh', [rules[rule], file], { encoding: 'utf8' });
    return { ok: result.status === 0, output: result.stdout + result.stderr };
  } finally { rmSync(directory, { recursive: true, force: true }); }
}

test('the subject rule accepts Conventional Commits only', () => {
  for (const subject of ['docs: explain the cache', 'refactor(session)!: split the store', 'build(deps): pin Bun']) {
    assert.equal(check(subject + '\n', 'subject').ok, true, subject);
  }
  for (const subject of ['Update stuff', 'feature: add x', 'docs:missing space', 'fix(Scope): upper case scope']) {
    const result = check(subject + '\n', 'subject');
    assert.equal(result.ok, false, subject);
    assert.match(result.output, /Conventional Commits/);
  }
});

test('the evidence rule requires a red test or a reason for a feature or fix only', () => {
  assert.equal(check('fix: keep scores\n\nRed before: "keeps scores" failed with null.\n', 'evidence').ok, true);
  assert.equal(check('feat(cache)!: add a source\n\nNo test: the host offers no observable effect.\n', 'evidence').ok, true);
  assert.equal(check('docs: explain the cache\n', 'evidence').ok, true);
  const missing = check('fix: keep scores\n\nThe cache kept nothing.\n', 'evidence');
  assert.equal(missing.ok, false);
  assert.match(missing.output, /Red before/);
});

test('comment lines that git strips do not count as evidence, and merges pass', () => {
  assert.equal(check('fix: keep scores\n# Red before: only in a comment\n', 'evidence').ok, false);
  assert.equal(check('# a comment first\ndocs: explain\n', 'subject').ok, true);
  for (const rule of ['subject', 'evidence'] as const) {
    assert.equal(check("Merge branch 'main' into feature\n", rule).ok, true);
    assert.equal(check('fixup! fix: keep scores\n', rule).ok, true);
  }
});
