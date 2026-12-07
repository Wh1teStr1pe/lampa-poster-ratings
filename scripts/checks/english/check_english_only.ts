import { readFileSync } from 'node:fs';
import { report } from '../report';
import { cyrillicPositions } from './cyrillic_text';

// Repository text is English (AGENTS.md). The hook passes the staged files to check.
const problems = process.argv.slice(2).flatMap(path =>
  cyrillicPositions(readFileSync(path, 'utf8')).map(position => path + ':' + position.line + ':' + position.column));
report('English only', problems);
