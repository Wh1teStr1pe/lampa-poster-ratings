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
