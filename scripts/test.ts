import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';

// Give each browser fixture its own process. Long chains of WebView-sized
// script transfers can stall the Bun/Chromium connection in a single process.
const files = readdirSync('src/tests', { recursive: true, encoding: 'utf8' })
  .filter(name => /(?:^|\.)(?:test|spec)\.[cm]?[jt]sx?$|_(?:test|spec)\.[cm]?[jt]sx?$/.test(name))
  .map(name => './' + join('src/tests', name)).sort();
if (!files.length) throw new Error('No tests found');

const rootSuites = files.filter(path => /^\.\/src\/tests\/integration\/[^/]+$/.test(path));
const rest = files.filter(path => !rootSuites.includes(path));
let failed = false;
for (const group of [rest, ...rootSuites.map(file => [file])]) {
  if (!group.length) continue;
  const result = spawnSync(process.execPath, ['test', '--timeout', '30000', ...group], { stdio: 'inherit' });
  if (result.error) throw result.error;
  if (result.status !== 0) failed = true;
}
if (failed) process.exitCode = 1;
