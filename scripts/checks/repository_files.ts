import { spawnSync } from 'node:child_process';

// The one place that asks git for files, so every check sees the repository the same way.
// A failing git call throws: a check never passes because git could not answer.
function git(args: readonly string[]): string {
  const result = spawnSync('git', args, { encoding: 'utf8' });
  if (result.status !== 0) throw new Error('git ' + args.join(' ') + ' failed: ' + result.stderr);
  return result.stdout;
}

const entries = (output: string) => output.split('\0').filter(Boolean);

// The files in the index: tracked files and the staged ones, with the exact case of their names.
export function trackedFiles(pattern: string): string[] {
  return entries(git(['ls-files', '-z', '--', pattern]));
}

// Every path the next commit adds, changes, renames or deletes.
export function stagedPaths(): string[] {
  return entries(git(['diff', '--cached', '--name-only', '-z']));
}

export interface StagedChange {
  // A added, M modified, D deleted, R renamed, C copied, T type changed.
  readonly status: string;
  readonly path: string;
  // The path before a rename or copy.
  readonly previous?: string;
}

// Staged changes under a pattern, with renames detected. The check decides which ones matter.
export function stagedChanges(pattern: string): StagedChange[] {
  const fields = entries(git(['diff', '--cached', '--name-status', '-z', '-M', '--', pattern]));
  const changes: StagedChange[] = [];
  for (let index = 0; index < fields.length;) {
    const status = (fields[index++] ?? '').charAt(0);
    if (status === 'R' || status === 'C') {
      const previous = fields[index++] ?? '';
      changes.push({ status, path: fields[index++] ?? '', previous });
    } else changes.push({ status, path: fields[index++] ?? '' });
  }
  return changes;
}

// The committed text of a file; null when there is no commit yet or the path is not in it.
export function committedText(path: string): string | null {
  if (spawnSync('git', ['rev-parse', '--verify', '--quiet', 'HEAD']).status !== 0) return null;
  if (git(['ls-tree', '--name-only', 'HEAD', '--', path]).trim() === '') return null;
  return git(['show', 'HEAD:' + path]);
}

// The staged text of a file.
export function stagedText(path: string): string {
  return git(['show', ':' + path]);
}
