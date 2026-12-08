import { acceptedAdrProblems } from '../adr/accepted_adr_changes';
import { boundaryChangeWithoutAdr } from '../adr/boundary_change_adr';
import type { ChangeSet } from '../change_set';
import { commitMessageProblems } from '../commit_message/commit_message';
import { thresholdProblems } from '../thresholds/threshold_baseline';

// This check's command. A commit whose tree lacks it predates the check and was checked by the
// hooks of its own time, under rules that were older than the current ones.
export const pushedCommitCheck = 'scripts/checks/pushed/check_pushed_commits.ts';

// The problems the commit-msg and change checks would have found in one commit, so a commit made
// with --no-verify cannot be pushed unchecked. `label` names the commit in each problem, and
// `merge` says whether it has several parents.
export function pushedCommitProblems(label: string, message: string, set: ChangeSet, merge = false): string[] {
  if (set.after(pushedCommitCheck) === null) return [];
  const boundary = boundaryChangeWithoutAdr(set.changes('.'));
  return [
    ...commitMessageProblems(message, merge),
    ...acceptedAdrProblems(set),
    ...thresholdProblems(set),
    ...(boundary ? [boundary] : []),
  ].map(problem => label + ': ' + problem);
}
