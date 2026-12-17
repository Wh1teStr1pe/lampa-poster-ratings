import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';

// Keep cancellation local to the dependency graph. A browser without native
// cancellation must continue to select the host route through window.
function bundle(entry: string, format: string): string {
  // Keep the translation entries on their own lines for the repository language check.
  const flags = format === 'iife' ? ['--minify-identifiers', '--minify-syntax'] : ['--minify'];
  return execFileSync(process.execPath, ['build', entry, '--target', 'browser', '--format', format, ...flags], {
    env: { ...process.env, NODE_ENV: 'production' }, encoding: 'utf8', maxBuffer: 16 * 1024 * 1024,
  });
}

const flag = process.argv.indexOf('--outfile');
const path = process.argv[flag + 1];
if (flag < 0 || !path) throw new Error('Expected --outfile and a path');
const notices = ['LICENSE', 'THIRD_PARTY_NOTICES.md'].map(file => readFileSync(file, 'utf8')).join('\n');
if (notices.includes('*/')) throw new Error('Invalid notice');
const require = createRequire(import.meta.url);
const entry = require.resolve('abort-controller/dist/abort-controller.mjs');
const fallback = bundle(entry, 'cjs');
const plugin = bundle('src/bootstrap.ts', 'iife');
// The Extensions screen looks for a literal host API reference even after minification.
writeFileSync(path, `/*!
${notices}*/
// Lampa Poster Ratings uses Lampa.Listener and Lampa.SettingsApi.
((AbortController)=>{\n${plugin}\n})((()=>{
  try {
    const native = window.AbortController;
    if (typeof native === 'function' && typeof native.prototype?.abort === 'function') return native;
  } catch {}
  const module = { exports: {} };
  const exports = module.exports;
  ${fallback}
  return module.exports.default;
})());\n`);
