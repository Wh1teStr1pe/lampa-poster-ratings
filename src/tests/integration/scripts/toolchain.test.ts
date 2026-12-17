import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const yaml = (globalThis as unknown as { Bun: { YAML: { parse(text: string): unknown } } }).Bun.YAML;
type Workflow = { jobs: Record<string, {steps: {run?: string}[]}> };

test('one direct Playwright dependency owns Chromium for every current-browser job', () => {
  const pkg = JSON.parse(readFileSync('package.json', 'utf8')) as { devDependencies: Record<string, string> };
  assert.deepEqual(Object.keys(pkg.devDependencies).filter(name => name.includes('playwright')), ['@playwright/test']);
  for (const [file, jobs] of [
    ['delivery', ['e2e', 'visual', 'coverage']],
    ['maintenance', ['smoke', 'compatibility', 'full', 'endurance']],
  ] as const) {
    const workflow = yaml.parse(readFileSync('.github/workflows/' + file + '.yml', 'utf8')) as Workflow;
    for (const job of jobs) {
      const installs = workflow.jobs[job]!.steps.map(step => step.run).filter(run => run?.startsWith('bun') && run.endsWith(' chromium'));
      assert.deepEqual(installs, ['bun run playwright install --with-deps chromium'], job);
    }
  }
});
