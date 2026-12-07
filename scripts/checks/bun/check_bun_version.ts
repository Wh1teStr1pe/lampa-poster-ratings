import { readFileSync } from 'node:fs';
import { report } from '../report';
import { bunVersionMismatch, pinnedBunVersion } from './pinned_bun';

const mismatch = bunVersionMismatch(pinnedBunVersion(JSON.parse(readFileSync('package.json', 'utf8'))), process.versions.bun ?? 'unknown');
report('Bun version', mismatch ? [mismatch] : []);
