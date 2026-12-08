import { report } from '../report';
import { commitChangeSet, commitMessage, commitsBetween, isMerge } from '../repository_files';
import { pushedCommitProblems } from './pushed_commit';

// prek passes the pushed range; a new branch has no start, and a manual run has neither.
const ref = (value: string | undefined) => (value && !/^0+$/.test(value) ? value : null);
const from = ref(process.env.PRE_COMMIT_FROM_REF);
const to = ref(process.env.PRE_COMMIT_TO_REF) ?? 'HEAD';

report('Pushed commits', commitsBetween(from, to).flatMap(commit =>
  pushedCommitProblems(commit.slice(0, 12), commitMessage(commit), commitChangeSet(commit), isMerge(commit))));
