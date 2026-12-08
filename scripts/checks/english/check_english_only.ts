import { readFileSync } from 'node:fs';
import { report } from '../report';
import { englishProblems } from './cyrillic_text';

// Repository text has no Cyrillic (AGENTS.md asks for English). The hook passes the staged text files;
// their paths are checked by check_english_paths.ts.
report('English only', process.argv.slice(2).flatMap(path => englishProblems(path, readFileSync(path))));
