import { spawnSync } from 'node:child_process';

// The one place that asks git for files, so every check sees the repository the same way.
function git(args: readonly string[]): string {
  const result = spawnSync('git', args, { encoding: 'utf8' });
  if (result.status !== 0) throw new Error('git ' + args.join(' ') + ' failed: ' + result.stderr);
  return result.stdout;
}

export function trackedFiles(pattern: string): string[] {
  return git(['ls-files', '-z', '--', pattern]).split('\0').filter(Boolean);
}

// Every path the next commit adds, changes, renames or deletes.
export function stagedPaths(): string[] {
  return git(['diff', '--cached', '--name-only', '-z']).split('\0').filter(Boolean);
}

export function stagedModifications(pattern: string): string[] {
  return git(['diff', '--cached', '--name-only', '-z', '--diff-filter=M', '--', pattern]).split('\0').filter(Boolean);
}

// The committed and the staged text of a file; null when it has no committed version.
export function committedText(path: string): string | null {
  const result = spawnSync('git', ['show', 'HEAD:' + path], { encoding: 'utf8' });
  return result.status === 0 ? result.stdout : null;
}

export function stagedText(path: string): string {
  return git(['show', ':' + path]);
}
