import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../../../../', import.meta.url));
const script = (name: string) => join(root, 'scripts/checks', name);

function run(name: string, args: readonly string[], cwd = root) {
  const result = spawnSync(process.execPath, [script(name), ...args], { cwd, encoding: 'utf8' });
  return { status: result.status, output: result.stdout + result.stderr };
}

function git(cwd: string, ...args: string[]) {
  const result = spawnSync('git', args, { cwd, encoding: 'utf8', env: { ...process.env, GIT_CONFIG_GLOBAL: '/dev/null' } });
  assert.equal(result.status, 0, result.stderr);
}

test('the documentation of this repository has no broken links', () => {
  const result = run('doc_links/check_doc_links.ts', []);
  assert.equal(result.status, 0, result.output);
});

test('a staged change to the body of an accepted ADR is rejected, a status change is not', () => {
  const repo = mkdtempSync(join(tmpdir(), 'adr-check-'));
  try {
    git(repo, 'init', '-q');
    mkdirSync(join(repo, 'docs/adr'), { recursive: true });
    const adr = join(repo, 'docs/adr/0001-x.md');
    writeFileSync(adr, '# 0001. X\n\nStatus: Accepted\n\nDecide x.\n');
    git(repo, 'add', '.');
    git(repo, '-c', 'user.name=t', '-c', 'user.email=t@t', '-c', 'commit.gpgsign=false', 'commit', '-qm', 'docs: add');
    writeFileSync(adr, '# 0001. X\n\nStatus: Accepted, amended by 0002\n\nDecide x.\n');
    git(repo, 'add', '.');
    assert.equal(run('adr/check_accepted_adrs.ts', [], repo).status, 0);
    writeFileSync(adr, '# 0001. X\n\nStatus: Accepted\n\nDecide y.\n');
    git(repo, 'add', '.');
    const rejected = run('adr/check_accepted_adrs.ts', [], repo);
    assert.equal(rejected.status, 1);
    assert.match(rejected.output, /docs\/adr\/0001-x.md.*line 5/s);
  } finally { rmSync(repo, { recursive: true, force: true }); }
});

test('files with Cyrillic text are rejected with their positions', () => {
  const directory = mkdtempSync(join(tmpdir(), 'english-check-'));
  try {
    writeFileSync(join(directory, 'ok.md'), 'English only\n');
    writeFileSync(join(directory, 'bad.md'), 'One\n\u0414\u0432\u0430\n');
    assert.equal(run('english/check_english_only.ts', [join(directory, 'ok.md')]).status, 0);
    const rejected = run('english/check_english_only.ts', [join(directory, 'ok.md'), join(directory, 'bad.md')]);
    assert.equal(rejected.status, 1);
    assert.match(rejected.output, /bad\.md:2:1/);
  } finally { rmSync(directory, { recursive: true, force: true }); }
});

test('the running Bun matches the pinned one', () => {
  const result = run('bun/check_bun_version.ts', []);
  assert.equal(result.status, 0, result.output);
});

function repository(files: Record<string, string>) {
  const repo = mkdtempSync(join(tmpdir(), 'repository-check-'));
  const write = (entries: Record<string, string>) => {
    for (const [path, text] of Object.entries(entries)) {
      mkdirSync(join(repo, path, '..'), { recursive: true });
      writeFileSync(join(repo, path), text);
    }
  };
  git(repo, 'init', '-q');
  write(files);
  git(repo, 'add', '.');
  git(repo, '-c', 'user.name=t', '-c', 'user.email=t@t', '-c', 'commit.gpgsign=false', 'commit', '-qm', 'test: start');
  return { repo, stage(entries: Record<string, string>) { write(entries); git(repo, 'add', '.'); } };
}

test('a staged change to the dependency rules without an ADR is rejected', () => {
  const { repo, stage } = repository({ '.dependency-cruiser.cjs': 'module.exports = {};\n' });
  try {
    stage({ '.dependency-cruiser.cjs': 'module.exports = { forbidden: [] };\n' });
    assert.equal(run('adr/check_boundary_adr.ts', [], repo).status, 1);
    stage({ 'docs/adr/0002-boundary.md': '# 0002. Boundary\n' });
    assert.equal(run('adr/check_boundary_adr.ts', [], repo).status, 0);
  } finally { rmSync(repo, { recursive: true, force: true }); }
});

test('a staged raise of an architecture threshold is rejected, a lower one is not', () => {
  const thresholds = 'src/tests/support/architecture_thresholds.ts';
  const { repo, stage } = repository({ [thresholds]: 'export const maxFanOut = 14;\n' });
  try {
    stage({ [thresholds]: 'export const maxFanOut = 13;\n' });
    assert.equal(run('thresholds/check_threshold_baseline.ts', [], repo).status, 0);
    stage({ [thresholds]: 'export const maxFanOut = 15;\n' });
    const raised = run('thresholds/check_threshold_baseline.ts', [], repo);
    assert.equal(raised.status, 1);
    assert.match(raised.output, /maxFanOut: 14 -> 15/);
  } finally { rmSync(repo, { recursive: true, force: true }); }
});

test('every layer of this repository is documented in the layer guide', () => {
  const result = run('layers/check_documented_layers.ts', []);
  assert.equal(result.status, 0, result.output);
});
