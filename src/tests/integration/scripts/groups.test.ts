import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { tmpdir } from 'node:os';

function project() {
  const cwd = mkdtempSync(join(tmpdir(), 'ratings-suites-'));
  const directory = join(cwd, 'src/tests/integration');
  mkdirSync(directory, { recursive: true });
  function add(name: string, marker = '') {
    writeFileSync(join(cwd, 'src/tests', name + '.test.ts'),
      "import { test } from 'node:test';\n" + marker + "\ntest('" + name + "', () => {});");
  }
  const run = (...args: string[]) => spawnSync(process.execPath, [resolve('scripts/test.ts'), ...args], { cwd, encoding: 'utf8' });
  return { cwd, add, run, remove: () => rmSync(cwd, { force: true, recursive: true }) };
}

test('suites partition test files once and retain JUnit reports on failure', () => {
  const p = project();
  try {
    assert.notEqual(p.run().status, 0);
    p.add('alpha');
    p.add('integration/first', '/* Example only:\nimport { launchBrowser } from \'../support/browser\';\n*/');
    p.add('integration/web', "import type { Page } from '@playwright/test';");
    p.add('integration/architecture_types');
    p.add('integration/broken', "test('failure', () => { throw Error('fixture'); });");
    for (const [suite, marker] of [['unit', 'alpha'], ['integration', 'first'], ['e2e', 'web'], ['repository', 'architecture_types']] as const) {
      const result = p.run(suite, '--junit');
      assert.equal(result.status, suite === 'integration' ? 1 : 0, result.stderr);
      const xml = readFileSync(join(p.cwd, 'reports', suite, '0.xml'), 'utf8');
      assert.match(xml, new RegExp(suite === 'integration' ? 'failure' : marker));
      if (suite === 'integration') assert.match(readFileSync(join(p.cwd, 'reports', suite, '1.xml'), 'utf8'), /first/);
      else assert.doesNotMatch(xml, /broken/);
    }
    assert.notEqual(p.run('unknown').status, 0);
    assert.equal(p.run().status, 1);
  } finally { p.remove(); }
});
