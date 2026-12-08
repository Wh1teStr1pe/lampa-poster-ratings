import { readFileSync } from 'node:fs';
import { report } from '../report';
import { mergeInProgress } from '../repository_files';
import { commitMessageProblems } from './commit_message';

// The commit-msg hook passes the file that holds the message; a merge subject needs a merge.
report('Commit message', commitMessageProblems(readFileSync(process.argv[2] ?? '', 'utf8'), mergeInProgress()));
