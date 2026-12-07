import { readFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { report } from '../report';
import { trackedFiles } from '../repository_files';
import { brokenLinks } from './broken_links';

// A link must name a file in the index, with its exact case, or a directory that holds one.
const files = trackedFiles('.');
const paths = new Set(files);
for (const file of files) for (let directory = dirname(file); directory !== '.'; directory = dirname(directory)) paths.add(directory);

const documents = new Map(files.filter(path => path.endsWith('.md')).map(path => [path, readFileSync(path, 'utf8')]));
report('Documentation links', brokenLinks(documents, path => paths.has(path)).map(link => link.document + ': ' + link.target));
