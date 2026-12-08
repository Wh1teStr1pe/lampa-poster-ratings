import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { report } from '../report';
import { nodeVersionMismatch } from './pinned_node';

const running = spawnSync('node', ['--version'], { encoding: 'utf8' });
const mismatch = nodeVersionMismatch(readFileSync('mise.toml', 'utf8'), running.status === 0 ? running.stdout : '');
report('Node version', mismatch ? [mismatch] : []);
