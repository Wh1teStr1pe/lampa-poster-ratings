import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';

const repo = 'Wh1teStr1pe/lampa-poster-ratings';
const evidence = 'Red before: scores overlapped.\nGreen after: both fit.';
const normal = { author: '123', branch: 'fix/42/align-scores', title: 'fix(ui): align scores', body: evidence + '\nCloses #42' };

function check(change: Partial<typeof normal> = {}, issue = '42', history = 'fix(ui): align scores', target = repo) {
  const temp = mkdtempSync(join(tmpdir(), 'ratings-pr-'));
  const input = { ...normal, ...change };
  try {
    writeFileSync(join(temp, 'gh'), '#!/bin/sh\ntest "$1" = api && test "$2" = repos/Wh1teStr1pe/lampa-poster-ratings/issues/42 || exit 1\necho "$ISSUE"\n', { mode: 0o755 });
    const run = spawnSync(process.execPath, ['scripts/ci/pull_request.ts'], { encoding: 'utf8', env: {
      ...process.env, PATH: temp + ':' + process.env.PATH, ISSUE: issue, AUTHOR: input.author, HEAD_REPO: target,
      BRANCH: input.branch, TITLE: input.title, BODY: input.body, HISTORY: history,
    } });
    return run.status === 0 ? 'ok' : run.stderr;
  } finally { rmSync(temp, { recursive: true, force: true }); }
}

test('PR policy checks issue identity, links and branch syntax, including forks', () => {
  assert.equal(check(), 'ok');
  assert.equal(check({ body: evidence + '\nRefs #42' }, '42', undefined, 'fork/test'), 'ok');
  for (const branch of ['fix/align-scores', 'fix/42/Upper', 'fix/042/missing', 'fix/0/missing', 'fix/42/two--words', 'other/42/bad']) {
    assert.match(check({ branch }), /branch|issue/i);
  }
  assert.match(check({}, 'PR'), /issue/i);
  assert.match(check({ body: evidence + '\nCloses #421' }), /link/i);
  assert.match(check({ branch: 'fix/43/unknown' }), /issue/i);
});

test('only the verified owner can omit the number and bot-shaped branches grant no privilege', () => {
  const owner = { author: '66954477', branch: 'fix/align-scores', body: evidence };
  assert.equal(check(owner), 'ok');
  assert.match(check({ ...owner, title: 'fix: no evidence', body: '' }), /Red before/);
  assert.match(check({ ...owner, branch: 'fix/42/align-scores' }), /link/i);
  assert.match(check({ ...owner, branch: 'fix/align--scores' }), /branch/i);
  const bot = { branch: 'dependabot/bun/tool-1.0.1', title: 'chore(deps): bump tool', body: '' };
  assert.match(check(bot, '', 'chore(deps): bump tool'), /branch/i);
  assert.equal(check({ ...bot, author: '49699333' }, '', 'chore(deps): bump tool'), 'ok');
  assert.match(check({ ...bot, author: '49699333' }, '', 'chore(deps): bump tool', 'fork/test'), /branch/i);
});

test('squash cannot drop a feature or breaking change and checks both TDD outcomes', () => {
  assert.match(check({}, '42', 'feat: add scores'), /feat/);
  assert.match(check({}, '42', 'fix!: replace keys'), /breaking/i);
  assert.match(check({}, '42', 'fix: replace keys\n\nBREAKING CHANGE: incompatible'), /breaking/i);
  assert.equal(check({ title: 'fix!: replace keys' }, '42', 'fix!: replace keys'), 'ok');
  assert.match(check({ body: 'Red before: stale.\nRefs #42' }), /Green after/);
  assert.match(check({ title: 'random' }), /Conventional/);
});

test('the squash subject cannot conceal version changes or rely on text in a PR description', () => {
  assert.match(check({ body: evidence + '\nCloses #42\nfeat!: copied title' }, '42', 'feat!: breaking'), /breaking/i);
  assert.match(check({ title: 'feat(ci): suppress', body: evidence + '\nRefs #42' }, '42', 'feat: add scores'), /scope/i);
  assert.match(check({ title: 'docs: suppress fix' }), /fix/i);
  assert.match(check({ title: 'fixup! fix: temporary' }), /squash/i);
  assert.match(check({ body: 'No test: impossible\nRefs #42\nGreen after: none' }), /Red before/);
  assert.equal(check({ body: evidence + '\nRefs #42\n\nBREAKING CHANGE: invalidates old caches' }, '42', 'feat!: change cache'), 'ok');
});

test('instructions in the template and hidden issue links are not evidence', () => {
  assert.match(check({ body: '<!--\n' + evidence + '\n-->\nRefs #42' }), /Red before/);
  assert.match(check({ body: evidence + '\n<!--\nRefs #42\n-->' }), /Link/);
  assert.equal(check({ body: evidence.replace('\n', '\r\n') + '\r\nRefs #42' }), 'ok');
});

test('a comment cannot assemble a fake issue link or evidence prefix', () => {
  assert.match(check({ body: evidence + '\nCl<!-- -->oses #42' }), /Link/);
  assert.match(check({ body: 'Red be<!-- -->fore: failed\nGreen after: fixed\nRefs #42' }), /Red before/);
});

test('fenced examples cannot satisfy issue or TDD requirements', () => {
  assert.match(check({ body: evidence + '\n~~~\nCloses #42\n~~~' }), /Link/);
  assert.match(check({ body: '```text\n' + evidence + '\n```\nRefs #42' }), /Red before/);
});
