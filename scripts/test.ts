import { mkdirSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import ts from 'typescript';

function suite(file: string) {
  if (/^\.\/src\/tests\/integration\/(?:architecture_|import_boundaries\.|bundle_freshness\.)/.test(file)) return 'repository';
  if (!file.includes('/integration/')) return 'unit';
  const { importedFiles } = ts.preProcessFile(readFileSync(file, 'utf8'));
  return importedFiles.some(({ fileName }) => fileName === '@playwright/test' || fileName.endsWith('/support/browser'))
    ? 'e2e' : 'integration';
}

const selected = process.argv[2];
const files = readdirSync('src/tests', { recursive: true, encoding: 'utf8' })
  .filter(name => /(?:^|\.|_)(?:test|spec)\.[cm]?[jt]sx?$/.test(name))
  .map(name => './' + join('src/tests', name)).sort()
  .filter(file => !selected || suite(file) === selected);
if (!files.length) throw new Error('Empty test suite');

// Isolate browser fixtures and top-level integration tests. Each process owns its report.
const top = files.filter(path => /^\.\/src\/tests\/integration\/[^/]+$/.test(path));
const groups = [files.filter(path => !top.includes(path)), ...top.map(file => [file])].filter(group => group.length);
for (const [index, group] of groups.entries()) {
  const args = ['test', '--timeout', '30000'];
  if (process.argv.includes('--junit')) {
    const dir = join('reports', selected!);
    mkdirSync(dir, { recursive: true });
    args.push('--reporter=junit', '--reporter-outfile=' + join(dir, index + '.xml'));
  }
  const result = spawnSync(process.execPath, [...args, ...group], { stdio: 'inherit' });
  if (result.status !== 0) process.exitCode = 1;
}
