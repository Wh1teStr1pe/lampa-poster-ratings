import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const repo = 'Wh1teStr1pe/lampa-poster-ratings';
const base = { dependencies: { library: '1.0.0' }, devDependencies: { tool: '1.0.2', types: '24' } };
const head = { ...base, devDependencies: { ...base.devDependencies, tool: '1.0.3' } };
const pr = { user: { id: 49699333, login: 'dependabot[bot]' }, state: 'open', draft: false,
  head: { ref: 'dependabot/bun/tool-1.0.3', repo: {full_name: repo} }, base: { ref: 'main' } };
function eligible(changes: object) {
  const input = JSON.stringify({ pr, base, head, files: ['bun.lock', 'package.json'], ...changes });
  const result = spawnSync('jq', ['-e', '-f', '.github/ci/patch.jq'], { input, encoding: 'utf8' });
  assert.ok(result.status === 0 || result.status === 1, result.stderr);
  return result.status === 0;
}

test('only an ungrouped Dependabot patch to a direct development dependency is eligible', () => {
  assert.ok(eligible({}));
  for (const version of ['1.1.0', '2.0.0', '1.0.1', '1.0.2', '^1.0.3', '1.0.3-beta', 'git+https://example.invalid']) {
    assert.equal(eligible({ head: { ...head, devDependencies: { ...head.devDependencies, tool: version } } }), false);
  }
  for (const change of [{ user: { id: 123, login: 'dependabot[bot]' } }, { draft: true }, { state: 'closed' },
    { base: { ref: 'other' } }, { head: { ...pr.head, repo: {full_name: 'fork/source'} } },
    { head: { ...pr.head, ref: 'dependabot/github_actions/action-1' } }]) assert.equal(eligible({ pr: { ...pr, ...change } }), false);
  for (const change of [
    { files: ['bun.lock', 'package.json', 'extra.ts'] }, { head: { ...head, scripts: { postinstall: 'unexpected' } } },
    { head: { ...head, dependencies: { library: '1.0.1' } } }, { head: { ...head, devDependencies: { tool: '1.0.3' } } },
    { head: { ...head, devDependencies: { ...head.devDependencies, other: '1.0.1' } } },
  ]) assert.equal(eligible(change), false);
});

test('automated merging is bound to the successful head and never executes a PR checkout', () => {
  const workflow = readFileSync('.github/workflows/delivery.yml', 'utf8');
  const text = workflow.slice(workflow.indexOf('  patch:'));
  assert.doesNotMatch(text, /workflow_run/);
  assert.match(text, /needs: \[required\][\s\S]*?dependabot\[bot\]/);
  assert.match(text, /--match-head-commit/);
  assert.doesNotMatch(text, /pull_request_target|actions\/checkout|bun install|--admin/);
});
