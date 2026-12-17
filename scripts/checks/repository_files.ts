import { spawnSync } from 'node:child_process';
import type { ChangeSet, FileChange } from './change_set';

// The one place that asks git for files, so every check sees the repository the same way.
// A failing git call throws: a check never passes because git could not answer.
function git(args: readonly string[]): string {
  const result = spawnSync('git', args, { encoding: 'utf8' });
  if (result.status !== 0) throw new Error('git ' + args.join(' ') + ' failed: ' + result.stderr);
  return result.stdout;
}

const succeeds = (args: readonly string[]) => spawnSync('git', args).status === 0;
const entries = (output: string) => output.split('\0').filter(Boolean);

// The files in the index: tracked files and the staged ones, with the exact case of their names.
export function trackedFiles(pathspec: string): string[] {
  return entries(git(['ls-files', '-z', '--', pathspec]));
}

// Parses `--name-status -z` output.
function fileChanges(output: string): FileChange[] {
  const fields = entries(output);
  const changes: FileChange[] = [];
  for (let index = 0; index < fields.length;) {
    const status = (fields[index++] ?? '').charAt(0);
    if (status === 'R' || status === 'C') {
      const previous = fields[index++] ?? '';
      changes.push({ status, path: fields[index++] ?? '', previous });
    } else changes.push({ status, path: fields[index++] ?? '' });
  }
  return changes;
}

// The text of a path in a commit, or in the index for revision ''; null where it does not exist.
function textAt(revision: string, path: string): string | null {
  const exists = revision === ''
    ? git(['ls-files', '-z', '--', path]).split('\0').includes(path)
    : git(['ls-tree', '-z', '--name-only', revision, '--', path]).split('\0').includes(path);
  return exists ? git(['show', revision + ':' + path]) : null;
}

// The staged index against HEAD.
export function stagedChangeSet(): ChangeSet {
  const head = succeeds(['rev-parse', '--verify', '--quiet', 'HEAD']) ? 'HEAD' : null;
  return {
    changes: pathspec => fileChanges(git(['diff', '--cached', '--name-status', '-z', '-M', '--', pathspec])),
    before: path => head && textAt(head, path),
    after: path => textAt('', path),
    filesIn: directory => trackedFiles(directory),
  };
}
// A commit against its first parent; a root commit against nothing.
export function commitChangeSet(commit: string): ChangeSet {
  const parent = succeeds(['rev-parse', '--verify', '--quiet', commit + '^']) ? commit + '^' : null;
  return {
    changes: pathspec => fileChanges(git(parent
      ? ['diff', '--name-status', '-z', '-M', parent, commit, '--', pathspec]
      : ['diff-tree', '--root', '--no-commit-id', '-r', '--name-status', '-z', '-M', commit, '--', pathspec])),
    before: path => parent && textAt(parent, path),
    after: path => textAt(commit, path),
    filesIn: directory => entries(git(['ls-tree', '-r', '-z', '--name-only', commit, '--', directory])),
  };
}

// The commits that `to` and every local branch and tag add over the remotes and over `from`,
// oldest first. A push names one range, so commits on the other refs it sends are included.
export function commitsBetween(from: string | null, to: string, scope: 'push' | 'event' = 'push'): string[] {
  // A CI checkout can already have the tip under refs/remotes/origin.
  const refs = scope === 'event' ? [] : ['--branches', '--tags', '--not', '--remotes'];
  return entries(git(['log', '--format=%H', '-z', '--reverse', to, ...(from ? ['^' + from] : []), ...refs]));
}

// The commits that add a file with this name in any directory, in the history of `to` and the
// local branches and tags. A rename or a move counts as an addition, and so does the first one.
export function commitsAdding(name: string, to: string): string[] {
  return entries(git(['log', '-z', '--no-renames', '--diff-filter=A', '--format=%H', to, '--branches', '--tags', '--', ':(glob)**/' + name]));
}

// Whether `ancestor` is `commit` or one of its ancestors.
export function descends(commit: string, ancestor: string): boolean {
  const result = spawnSync('git', ['merge-base', '--is-ancestor', ancestor, commit], { encoding: 'utf8' });
  if (result.status === 0 || result.status === 1) return result.status === 0;
  throw new Error('git merge-base --is-ancestor failed: ' + result.stderr);
}

// Whether git is concluding a merge, so the commit being made records two parents.
export function mergeInProgress(): boolean {
  return succeeds(['rev-parse', '--verify', '--quiet', 'MERGE_HEAD']);
}

// Whether git has this commit.
export function isCommit(commit: string): boolean {
  return succeeds(['cat-file', '-e', commit + '^{commit}']);
}

// Whether a commit has more than one parent.
export function isMerge(commit: string): boolean {
  return git(['rev-list', '--parents', '-n', '1', commit]).trim().split(' ').length > 2;
}

// The message of a commit as git stored it.
export function commitMessage(commit: string): string {
  return git(['log', '-1', '--format=%B', commit]);
}
