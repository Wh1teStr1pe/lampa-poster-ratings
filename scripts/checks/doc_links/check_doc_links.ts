import { readFileSync } from 'node:fs';
import { report } from '../report';
import { trackedFiles } from '../repository_files';
import { brokenLinks, existingPaths } from './broken_links';

// A link must name a file in the index, with its exact case, or a directory that holds one.
const files = trackedFiles('.');
const paths = existingPaths(files);
const documents = new Map(files.filter(path => path.endsWith('.md')).map(path => [path, readFileSync(path, 'utf8')]));
report('Documentation links', brokenLinks(documents, path => paths.has(path)).map(link => link.document + ': ' + link.target));
