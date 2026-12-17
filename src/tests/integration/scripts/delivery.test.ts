import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';

type Job = {
  if?: string;
  needs?: string[];
  permissions?: Record<string, string>;
  steps: { uses?: string; run?: string; with?: Record<string, unknown> }[];
};
type Workflow = { permissions: object; on: Record<string, unknown>; jobs: Record<string, Job> };
const path = '.github/workflows/delivery.yml';
const yaml = (globalThis as unknown as { Bun: { YAML: { parse(text: string): unknown } } }).Bun.YAML;
const workflow = () => yaml.parse(readFileSync(path, 'utf8')) as Workflow;

test('untrusted changes cannot publish releases, attestations or Pages', () => {
  const { jobs, permissions, on } = workflow();
  assert.deepEqual(Object.keys(on).sort(), ['pull_request', 'push', 'workflow_dispatch']);
  assert.deepEqual(permissions, { contents: 'read' });
  assert.deepEqual(Object.keys(jobs).filter(name => jobs[name]!.permissions).sort(), ['deploy', 'release']);
  assert.deepEqual(jobs.deploy!.permissions, { pages: 'write', 'id-token': 'write' });
  assert.deepEqual(jobs.release!.permissions, { contents: 'write', attestations: 'write', 'id-token': 'write' });
  for (const job of [jobs.release!, jobs.site!]) {
    assert.match(job.if!, /github.ref == 'refs\/heads\/main'/);
    assert.match(job.if!, /github.event_name != 'pull_request'/);
    assert.ok(job.needs?.includes('verify') && job.needs.includes('security'));
  }
  assert.match(jobs.release!.if!, /github.event_name == 'workflow_dispatch' && inputs.release/);
  assert.deepEqual(jobs.deploy!.needs, ['site']);
  assert.deepEqual(jobs.smoke!.needs, ['site', 'deploy']);
  for (const job of Object.values(jobs)) for (const step of job.steps) {
    if (step.uses && !step.uses.startsWith('./')) assert.match(step.uses, /@[a-f0-9]{40}$/);
    if (step.uses?.startsWith('actions/checkout@')) assert.equal(step.with?.['persist-credentials'], false);
  }
});

test('release uses the verified artifact, never checks out or rebuilds with write access', () => {
  const { jobs } = workflow();
  const steps = jobs.release!.steps;
  assert.ok(steps.some(step => step.uses?.startsWith('actions/download-artifact@')));
  assert.ok(steps.some(step => step.uses?.startsWith('actions/attest@')));
  assert.ok(!steps.some(step => step.uses?.startsWith('actions/checkout@')));
  const script = steps.map(step => step.run).join('\n');
  assert.match(script, /gh release create/);
  assert.match(script, /--target "\$GITHUB_SHA"/);
  assert.doesNotMatch(script, /bun install|bun run build|--clobber/);
  const lint = spawnSync('actionlint', [path], { encoding: 'utf8' });
  assert.equal(lint.status, 0, lint.stdout + lint.stderr);
});

test('CI runs repository gates, validates Actions, audits dependencies and publishes the SBOM', () => {
  const { jobs } = workflow();
  const commands = (name: string) => jobs[name]!.steps.map(step => step.run).join('\n');
  assert.match(commands('quality'), /prek run --all-files/);
  assert.match(commands('quality'), /check_pushed_commits\.ts --ci/);
  assert.match(commands('security'), /zizmor --offline/);
  assert.match(commands('security'), /bun audit --audit-level=high/);
  assert.match(commands('security'), /gitleaks-history/);
  assert.match(commands('verify'), /prek run full-suite/);
  assert.match(commands('verify'), /syft scan file:bun.lock/);
  assert.match(commands('release'), /sbom.cdx.json/);
  assert.match(commands('smoke'), /sha256sum/);
  for (const name of ['site', 'release']) assert.ok(jobs[name]!.needs?.includes('quality'));
});

test('the release token verifies the published immutable object without administration access', () => {
  const commands = workflow().jobs.release!.steps.map(step => step.run).join('\n');
  assert.doesNotMatch(commands, /\/immutable-releases/);
  assert.match(commands, /releases\/tags\/\$TAG.*\.immutable/);
});

test('the frozen lockfile admits only registry packages with SHA-512 integrity', () => {
  const json = (globalThis as unknown as { Bun: { JSONC: { parse(text: string): unknown } } }).Bun.JSONC;
  const { packages } = json.parse(readFileSync('bun.lock', 'utf8')) as { packages: Record<string, unknown[]> };
  assert.ok(Object.keys(packages).length > 0);
  for (const [name, entry] of Object.entries(packages)) {
    assert.equal(entry[1], '', name);
    assert.match(String(entry[entry.length - 1]), /^sha512-[A-Za-z0-9+/]{86}==$/, name);
  }
});
