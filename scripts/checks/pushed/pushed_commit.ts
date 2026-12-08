import type { ChangeSet } from '../change_set';
import { changeRules } from '../change_rules';
import { commitMessageProblems } from '../commit_message/commit_message';

// This check's command. A commit that does not descend from a commit adding it predates the
// check and was checked by the hooks of its own time, under rules older than the current ones.
// Deleting the command later exempts nothing, and moving it counts the commits after its first addition.
export const pushedCommitCheck = 'scripts/checks/pushed/check_pushed_commits.ts';

// The commits a push names: from the commit the remote has, which git may not have when another
// clone pushed over it, to the one pushed. Zeros name no commit; a push that deletes a ref, whose
// new commit is zeros, adds none, so it returns null.
export function pushedRange(env: Readonly<Record<string, string | undefined>>, known: (commit: string) => boolean): { from: string | null; to: string } | null {
  const ref = (value: string | undefined) => (value && !/^0+$/.test(value) ? value : null);
  const to = env.PRE_COMMIT_TO_REF;
  if (to && /^0+$/.test(to)) return null;
  const from = ref(env.PRE_COMMIT_FROM_REF);
  return { from: from && known(from) ? from : null, to: ref(to) ?? 'HEAD' };
}

// The commits this check applies to: those that descend from a commit that added its command.
export function checkedCommits(commits: readonly string[], additions: readonly string[],
  descends: (commit: string, ancestor: string) => boolean): string[] {
  return commits.filter(commit => additions.some(addition => descends(commit, addition)));
}

// The problems the commit-msg and change checks would have found in one commit, so a commit made
// with --no-verify cannot be pushed unchecked. Each problem names the commit by its short hash, and
// `merge` says whether the commit has several parents.
export function pushedCommitProblems(commit: string, message: string, set: ChangeSet, merge = false): string[] {
  const label = commit.slice(0, 12);
  return [
    ...commitMessageProblems(message, merge),
    ...Object.values(changeRules).flatMap(rule => rule.problems(set)),
  ].map(problem => label + ': ' + problem);
}
