import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { createCoverageMap, type FileCoverageData } from 'istanbul-lib-coverage';
import { createContext } from 'istanbul-lib-report';
import { create } from 'istanbul-reports';
import { overview } from './overview';

const [, , directory, output] = process.argv;
if (!directory || !output) throw Error('Expected raw and report directories');
type Measurement = FileCoverageData & { hash: string };
const read = (file: string): Record<string, Measurement> =>
  JSON.parse(readFileSync(join(directory, file), 'utf8')) as Record<string, Measurement>;
const baseline = read('empty.json');
if (!Object.keys(baseline).length) throw Error('Empty coverage baseline');
const scopes = { plugin: createCoverageMap(), tools: createCoverageMap() };
function target(name: string) {
  return name.startsWith('src/') ? scopes.plugin : scopes.tools;
}

for (const [name, meta] of Object.entries(baseline)) target(name).addFileCoverage(meta);

for (const [scope, map] of Object.entries(scopes)) {
  if (!map.files().length) throw Error('Missing ' + scope + ' baseline');
}

function merge(name: string, entry: Measurement) {
  const meta = baseline[name];
  if (!meta) throw Error('Unknown coverage source ' + name);
  if (entry.hash !== meta.hash) throw Error('Stale coverage for ' + name);
  for (const kind of ['s', 'f', 'b'] as const) {
    if (Object.keys(meta[kind]).join() !== Object.keys(entry[kind]).join()) throw Error('Stale coverage for ' + name);
  }
  for (const [id, counts] of Object.entries(entry.b)) {
    if (counts.length !== meta.b[id]!.length) throw Error('Invalid branch counters in ' + name);
  }
  target(name).addFileCoverage({ ...meta, s: entry.s, f: entry.f, b: entry.b });
}

let browser = false, bun = false;
for (const file of readdirSync(directory).filter(name => /^(web|bun)-.*\.json$/.test(name))) {
  for (const [name, value] of Object.entries(read(file))) {
    merge(name, value);
    if (file.startsWith('web-')) browser = true;
    else bun = true;
  }
}
if (!browser) throw Error('Missing browser coverage');
if (!bun) throw Error('Missing Bun coverage');

for (const [name, map] of Object.entries(scopes)) {
  if (!map.getCoverageSummary().lines.total) throw Error('No executable lines for ' + name);
  const context = createContext({ dir: join(output, name), coverageMap: map });
  for (const format of ['json-summary', 'lcovonly', 'cobertura', 'json'] as const) create(format).execute(context);
  create('html').execute(createContext({ dir: join(output, 'public', name), coverageMap: map }));
  const summary = map.getCoverageSummary().toJSON();
  for (const metric of ['statements', 'functions', 'branches', 'lines'] as const) {
    const { covered, total } = summary[metric];
    console.log(name, metric, covered, '/', total);
    if (covered !== total) {
      console.error('Uncovered ' + name + ' ' + metric + ': ' + (total - covered));
      process.exitCode = 1;
    }
  }
}

const report = overview({ plugin: scopes.plugin.getCoverageSummary(), tools: scopes.tools.getCoverageSummary() });
writeFileSync(join(output, 'summary.md'), report.markdown);
writeFileSync(join(output, 'public/index.html'), report.html);
writeFileSync(join(output, 'public/badge.svg'), report.svg);
