import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../../../', import.meta.url));

// The browser tests load the committed bundle, so it must be built from the current sources.
test('the committed bundle matches a fresh build of the sources', () => {
  const directory = mkdtempSync(join(tmpdir(), 'poster-ratings-bundle-'));
  try {
    const output = join(directory, 'poster-ratings.js');
    const build = spawnSync(process.execPath, ['build', 'src/bootstrap.ts', '--target', 'browser', '--format', 'iife', '--outfile', output],
      { cwd: root, encoding: 'utf8' });
    assert.equal(build.status, 0, build.stderr);
    assert.ok(readFileSync(output, 'utf8') === readFileSync(join(root, 'poster-ratings.js'), 'utf8'),
      'poster-ratings.js is stale: run bun run build');
  } finally { rmSync(directory, { recursive: true, force: true }); }
});
