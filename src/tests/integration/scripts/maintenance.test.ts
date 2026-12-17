import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';

type Job = { name: string; if: string; permissions?: Record<string, string>; steps: {uses?: string; run?: string}[] };
type Schedule = { on: { schedule: {cron: string}[]; workflow_dispatch: unknown }; jobs: Record<string, Job> };
const yaml = (globalThis as unknown as { Bun: { YAML: { parse(text: string): unknown } } }).Bun.YAML;

test('maintenance has independent bounded schedules and no release permissions', () => {
  const path = '.github/workflows/maintenance.yml';
  const config = yaml.parse(readFileSync(path, 'utf8')) as Schedule;
  assert.deepEqual(config.on.schedule.map(job => job.cron), ['17 4 * * *', '37 4 * * 2', '17 5 1 * *']);
  assert.ok(config.on.workflow_dispatch);
  for (const [cron, expected] of [
    ['17 4 * * *', ['dependencies', 'workflows', 'smoke']],
    ['37 4 * * 2', ['codeql', 'secrets', 'property', 'mutation', 'compatibility', 'integrity', 'scorecard']],
    ['17 5 1 * *', ['full', 'endurance']],
  ] as const) {
    for (const key of expected) assert.ok(config.jobs[key]!.if.includes(cron), key);
  }
  for (const job of Object.values(config.jobs)) {
    assert.match(job.name, /^[a-z]+ \/ [a-z0-9-]+$/);
    for (const [key, value] of Object.entries(job.permissions ?? {})) {
      if (value === 'write') assert.equal(key, 'security-events');
    }
    for (const step of job.steps) {
      if (step.uses) assert.match(step.uses, /@[a-f0-9]{40}$/);
      assert.doesNotMatch(step.run ?? '', /gh release create|git push|gh pr merge/);
    }
  }
  const lint = spawnSync('actionlint', [path], { encoding: 'utf8' });
  assert.equal(lint.status, 0, lint.stdout + lint.stderr);
});

test('scheduled jobs use the pinned compatibility browser and exercise seeded and live fixtures', () => {
  const text = readFileSync('.github/workflows/maintenance.yml', 'utf8');
  assert.match(text, /npm ci .*--ignore-scripts/);
  assert.match(readFileSync('src/tests/support/browser.ts', 'utf8'), /RATINGS_BROWSER/);
  assert.match(readFileSync('src/tests/integration/application/session_model.test.ts', 'utf8'), /RATINGS_EXTENDED/);
  for (const file of ['live_downloads', 'endurance']) {
    assert.match(readFileSync('src/tests/support/' + file + '.ts', 'utf8'), /launchBrowser/);
  }
});

test('monthly mutation analysis covers every production layer and forces a fresh run', () => {
  const text = readFileSync('.github/workflows/maintenance.yml', 'utf8');
  assert.match(text, /--force/);
  for (const layer of ['domain', 'application', 'infrastructure', 'presentation', 'bootstrap']) {
    assert.ok(text.includes('src/' + layer), layer);
  }
  assert.match(text, /fail-fast: false/);
  assert.match(text, /timeout-minutes: 30/);
});
