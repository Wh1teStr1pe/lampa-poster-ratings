import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../../../../', import.meta.url));

interface Hook { id: string; entry?: string; stages?: string[]; always_run?: boolean; pass_filenames?: boolean; types?: string[] }
interface Config { minimum_prek_version?: string; default_stages: string[]; repos: { repo: string; hooks: Hook[] }[] }

const yaml = (globalThis as unknown as { Bun: { YAML: { parse(text: string): unknown } } }).Bun.YAML;
const config = yaml.parse(readFileSync(join(root, '.pre-commit-config.yaml'), 'utf8')) as Config;
const hooks = config.repos.flatMap(repo => repo.hooks);
const local = config.repos.filter(repo => repo.repo === 'local').flatMap(repo => repo.hooks);
const stages = (hook: Hook) => hook.stages ?? config.default_stages;
const byId = (id: string) => hooks.find(hook => hook.id === id) ?? assert.fail('no hook ' + id);

function commands(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap(entry => entry.isDirectory()
    ? commands(join(directory, entry.name))
    : /^check_.*\.ts$/.test(entry.name) ? [relative(root, join(directory, entry.name))] : []);
}

test('every repository check command runs in exactly one hook', () => {
  for (const command of commands(join(root, 'scripts/checks'))) {
    assert.equal(local.filter(hook => hook.entry === 'bun ' + command).length, 1, command);
  }
});

test('a hook that takes no file names runs on every commit, so deleting or renaming a file cannot skip it', () => {
  for (const hook of local.filter(hook => hook.pass_filenames === false)) assert.equal(hook.always_run, true, hook.id);
  for (const hook of local.filter(hook => hook.pass_filenames !== false && hook.id !== 'commit-message')) assert.deepEqual(hook.types, ['text'], hook.id);
});

test('checks of a change run on commit and on each pushed commit, checks of the tree on commit and push', () => {
  for (const id of ['accepted-adrs', 'boundary-adr', 'threshold-baseline', 'fast-tests']) assert.deepEqual(stages(byId(id)), ['pre-commit'], id);
  assert.deepEqual(stages(byId('commit-message')), ['commit-msg']);
  for (const id of ['pushed-commits', 'full-suite']) assert.deepEqual(stages(byId(id)), ['pre-push'], id);
  const tree = local.filter(hook => !['accepted-adrs', 'boundary-adr', 'threshold-baseline', 'fast-tests', 'commit-message', 'pushed-commits', 'full-suite'].includes(hook.id));
  for (const hook of tree) assert.deepEqual(stages(hook), ['pre-commit', 'pre-push'], hook.id);
  assert.equal(byId('lockfile').always_run, true);
  assert.match(config.minimum_prek_version ?? '', /^\d+\.\d+\.\d+$/);
});
