import { basename } from 'node:path';
import { report } from '../report';
import { commitChangeSet, commitMessage, commitsAdding, commitsBetween, descends, isCommit, isMerge } from '../repository_files';
import { checkedCommits, pushedCommitCheck, pushedCommitProblems, pushedRange } from './pushed_commit';

const range = pushedRange(process.env, isCommit);
const scope = process.argv.includes('--ci') ? 'event' : 'push';
const commits = range ? checkedCommits(
  commitsBetween(range.from, range.to, scope), commitsAdding(basename(pushedCommitCheck), range.to), descends
) : [];

report('Pushed commits', commits.flatMap(commit =>
  pushedCommitProblems(commit, commitMessage(commit), commitChangeSet(commit), isMerge(commit))));
