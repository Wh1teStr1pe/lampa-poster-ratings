import { readFileSync } from 'node:fs';
import { report } from '../report';
import { commitMessageProblems } from './commit_message';

// The commit-msg hook passes the file that holds the message.
report('Commit message', commitMessageProblems(readFileSync(process.argv[2] ?? '', 'utf8')));
