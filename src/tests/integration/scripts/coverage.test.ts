import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, rmSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';

function collect(web: boolean) {
  const dir = mkdtempSync(join(tmpdir(), 'coverage-check-'));
  const subject = { hash: 'fixture', path: 'src/sample.ts', statementMap: {
    0: { start: { line: 1, column: 0 }, end: { line: 1, column: 1 } },
    1: { start: { line: 2, column: 0 }, end: { line: 2, column: 1 } },
  }, fnMap: {}, branchMap: {}, s: { 0: 0, 1: 0 }, f: {}, b: {} };
  const entry = (first: number, second: number) => ({
    'src/sample.ts': { ...subject, s: { 0: first, 1: second } },
    'scripts/sample.ts': { ...subject, path: 'scripts/sample.ts', s: { 0: first, 1: first } },
  });
  const put = (name: string, value: unknown) => writeFileSync(join(dir, name + '.json'), JSON.stringify(value));
  put('empty', entry(0, 0));
  put('bun-1', entry(1, 0));
  if (web) put('web-1', entry(0, 1));
  return { dir, put, run: () => spawnSync(process.execPath, ['scripts/coverage/report.ts', dir, join(dir, 'out')], { encoding: 'utf8' }),
    close: () => rmSync(dir, { recursive: true, force: true }) };
}

test('coverage unions browsers and Bun by location and reports plugin and tooling separately', () => {
  const fixture = collect(true);
  try {
    const run = fixture.run();
    assert.equal(run.status, 0, run.stderr);
    for (const scope of ['plugin', 'tools']) {
      const report = readFileSync(join(fixture.dir, 'out', scope, 'cobertura-coverage.xml'), 'utf8');
      assert.match(report, /lines-covered="2"/);
      assert.match(report, /lines-valid="2"/);
    }
  } finally { fixture.close(); }
});

test('coverage fails closed for missing browser data and stale maps', () => {
  const fixture = collect(false);
  try {
    assert.match(fixture.run().stderr, /Missing browser/);
    fixture.put('web-1', { 'src/unexpected.ts': {} });
    assert.match(fixture.run().stderr, /Unknown coverage/);
  } finally { fixture.close(); }
});

test('an uncovered branch or line fails a 100 percent gate even if other files pass', () => {
  const fixture = collect(true);
  try {
    fixture.put('web-1', { 'src/sample.ts': { hash: 'fixture', s: { 0: 1, 1: 0 }, f: {}, b: {} } });
    const run = fixture.run();
    assert.notEqual(run.status, 0);
    assert.match(run.stderr, /Uncovered plugin/);
  } finally { fixture.close(); }
});

test('incomplete or inconsistent measurements cannot yield a green coverage gate', () => {
  const fixture = collect(true);
  try {
    fixture.put('web-1', { 'src/sample.ts': { hash: 'fixture', s: { 0: 1 }, f: {}, b: {} } });
    assert.match(fixture.run().stderr, /Stale coverage/);
    fixture.put('web-1', { 'src/sample.ts': { hash: 'fixture', s: { 0: 1, 1: 1 }, f: {}, b: {} } });
    rmSync(join(fixture.dir, 'bun-1.json'));
    assert.match(fixture.run().stderr, /Missing Bun/);
    fixture.put('empty', {});
    assert.match(fixture.run().stderr, /Empty coverage/);
  } finally { fixture.close(); }
});

test('a same-sized counter map from another build cannot satisfy a baseline', () => {
  const fixture = collect(true);
  try {
    fixture.put('web-1', { 'src/sample.ts': { hash: 'unrelated', s: { 0: 1, 1: 1 }, f: {}, b: {} } });
    assert.match(fixture.run().stderr, /Stale coverage/);
  } finally { fixture.close(); }
});
