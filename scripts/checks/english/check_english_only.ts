import { readFileSync } from 'node:fs';
import { basename } from 'node:path';
import { report } from '../report';
import { cyrillicPositions } from './cyrillic_text';

// Repository text is English (AGENTS.md). The hook passes the staged files to check.
// A file that is not UTF-8 cannot be read as text, so it is reported rather than skipped.
const decoder = new TextDecoder('utf-8', { fatal: true });

const problems = process.argv.slice(2).flatMap(path => {
  const name = cyrillicPositions(basename(path)).length > 0 ? [path + ': the file name is not English'] : [];
  let text: string;
  try { text = decoder.decode(readFileSync(path)); }
  catch { return [...name, path + ': not UTF-8']; }
  return [...name, ...cyrillicPositions(text).map(position => path + ':' + position.line + ':' + position.column)];
});
report('English only', problems);
