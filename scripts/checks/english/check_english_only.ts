import { readFileSync } from 'node:fs';
import { report } from '../report';
import { cyrillicPositions } from './cyrillic_text';

// Repository text has no Cyrillic (AGENTS.md asks for English). The hook passes the staged text files;
// their paths are checked by check_english_paths.ts.
// A file that is not UTF-8 cannot be read as text, so it is reported rather than skipped.
const decoder = new TextDecoder('utf-8', { fatal: true });

const problems = process.argv.slice(2).flatMap(path => {
  let text: string;
  try { text = decoder.decode(readFileSync(path)); }
  catch { return [path + ': not UTF-8']; }
  return cyrillicPositions(text).map(position => path + ':' + position.line + ':' + position.column);
});
report('English only', problems);
