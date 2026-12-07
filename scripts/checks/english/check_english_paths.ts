import { report } from '../report';
import { trackedFiles } from '../repository_files';
import { cyrillicPaths } from './cyrillic_text';

// Every path in the index, whatever the file holds, is named in English (AGENTS.md).
report('English paths', cyrillicPaths(trackedFiles('.')).map(path => path + ': the path is not English'));
