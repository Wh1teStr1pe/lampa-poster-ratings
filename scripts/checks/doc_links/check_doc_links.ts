import { existsSync, readFileSync } from 'node:fs';
import { report } from '../report';
import { trackedFiles } from '../repository_files';
import { brokenLinks } from './broken_links';

const documents = new Map(trackedFiles('*.md').map(path => [path, readFileSync(path, 'utf8')]));
report('Documentation links', brokenLinks(documents, existsSync).map(link => link.document + ': ' + link.target));
