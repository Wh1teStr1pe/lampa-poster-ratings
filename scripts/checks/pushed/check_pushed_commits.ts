import { report } from '../report';
import { commitChangeSet, commitMessage, commitsAdding, commitsBetween, descends, isMerge } from '../repository_files';
import { checkedCommits, pushedCommitCheck, pushedCommitProblems, pushedRange } from './pushed_commit';

const { from, to } = pushedRange(process.env);
const commits = checkedCommits(commitsBetween(from, to), commitsAdding(pushedCommitCheck, to), descends);

report('Pushed commits', commits.flatMap(commit =>
  pushedCommitProblems(commit.slice(0, 12), commitMessage(commit), commitChangeSet(commit), isMerge(commit))));
