import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const base = '1'.repeat(40);
const head = '2'.repeat(40);
const blob = '3'.repeat(40);
const bytes = Buffer.from('script\u0000\n');
const digest = createHash('sha256').update(bytes).digest('hex');
const other = '4'.repeat(64);

function run(name: string, mode = 'match', summary = true) {
  const cwd = mkdtempSync(join(tmpdir(), 'upstream-'));
  const output = join(cwd, 'summary');
  const config = join(cwd, '.github/ci/upstream-revisions.json');
  try {
    mkdirSync(join(cwd, '.github/ci'), { recursive: true });
    const data = JSON.stringify({
      lampa: { commit: base, files: { 'app.min.js': digest, 'css/app.css': mode === 'css' ? other : digest } },
      cardify: { commit: base, files: { 'cardify.js': digest } },
    });
    writeFileSync(config, data);
    writeFileSync(join(cwd, 'gh'), `#!/bin/sh
test "$1" = api || exit 1
case "$2" in
  repos/*/commits/main)
    case "$MODE" in
      offline) echo 'private failure' >&2; exit 1 ;;
      malformed) echo '::error::unsafe'; exit 0 ;;
    esac
    echo '${head}' ;;
  repos/yumata/lampa/contents/css/app.css?ref=${head})
    if [ "$MODE" = partial ]; then exit 1; fi
    echo '${blob}' ;;
  repos/yumata/lampa/contents/app.min.js?ref=${head}|repos/lampaplugins/store/contents/cardify.js?ref=${head})
    echo '${blob}' ;;
  repos/*/git/blobs/${blob})
    if [ "$MODE" = empty ]; then exit 0; fi
    if [ "$MODE" = invalid ]; then echo 'YmFk!!'; exit 0; fi
    echo '${bytes.toString('base64')}' ;;
  *) exit 1 ;;
esac
`, { mode: 0o755 });
    const env = { ...process.env, PATH: cwd + ':' + process.env.PATH, MODE: mode, GITHUB_STEP_SUMMARY: summary ? output : '' };
    const result = spawnSync(process.execPath, [resolve('scripts/ci/check_upstream.ts'), name], { cwd, env, encoding: 'utf8' });
    assert.equal(readFileSync(config, 'utf8'), data);
    return { ...result, summary: existsSync(output) ? readFileSync(output, 'utf8') : '' };
  } finally { rmSync(cwd, { force: true, recursive: true }); }
}

test('matching files stay green after unrelated commits, including binary content', () => {
  for (const id of ['lampa', 'cardify']) {
    const result = run(id);
    assert.equal(result.status, 0, result.stderr);
    assert.match(result.summary, /🟢/);
    assert.ok(result.summary.includes(digest));
    assert.doesNotMatch(result.stdout, /::warning/);
  }
  assert.match(run('cardify', 'match', false).stdout, /🟢/);
});

test('a CSS change alone warns and links the reviewed and observed revisions', () => {
  const result = run('lampa', 'css');
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /::warning.*css\/app.css/);
  assert.match(result.summary, /🟡/);
  assert.ok(result.summary.includes('yumata/lampa/compare/' + base + '...' + head));
  assert.ok(result.summary.includes(other) && result.summary.includes(digest));
});

test('missing, malformed and partial GitHub responses are non-blocking and never green', () => {
  for (const mode of ['offline', 'malformed', 'partial', 'empty', 'invalid']) {
    const result = run('lampa', mode);
    assert.equal(result.status, 0, result.stderr);
    assert.match(result.stdout, /::warning/);
    assert.match(result.summary, /🟡/);
    assert.doesNotMatch(result.summary + result.stdout + result.stderr, /🟢|unsafe|private failure/);
  }
});

test('unknown monitor names fail before any external request', () => {
  assert.match(run('unknown').stderr, /Unknown upstream/);
});
