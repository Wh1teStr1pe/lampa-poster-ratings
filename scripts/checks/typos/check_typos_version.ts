import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { report } from '../report';
import { typosVersionMismatch } from './pinned_typos';

const running = spawnSync('typos', ['--version'], { encoding: 'utf8' });
const mismatch = typosVersionMismatch(readFileSync('mise.toml', 'utf8'), running.status === 0 ? running.stdout : '');
report('typos version', mismatch ? [mismatch] : []);
