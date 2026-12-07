import { readFileSync } from 'node:fs';
import { report } from '../report';
import { bunPinMismatches, bunVersionMismatch, pinnedBunVersion } from './pinned_bun';

const packageJson: unknown = JSON.parse(readFileSync('package.json', 'utf8'));
const mismatch = bunVersionMismatch(pinnedBunVersion(packageJson), process.versions.bun ?? 'unknown');
report('Bun version', [...(mismatch ? [mismatch] : []), ...bunPinMismatches(packageJson, readFileSync('mise.toml', 'utf8'))]);
