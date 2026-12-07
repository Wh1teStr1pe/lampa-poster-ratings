// A path a change touches, as git reports it.
export interface FileChange {
  // A added, M modified, D deleted, R renamed, C copied, T type changed.
  readonly status: string;
  readonly path: string;
  // The path before a rename or copy.
  readonly previous?: string;
}

// One recorded change of the repository: the staged index against HEAD, or a pushed commit
// against its parent. Checks of a change read it only through this interface.
export interface ChangeSet {
  // The changes under a pathspec, with renames detected.
  changes(pathspec: string): readonly FileChange[];
  // The text of a path before and after the change; null where the path does not exist.
  before(path: string): string | null;
  after(path: string): string | null;
  // The files under a directory after the change.
  filesIn(directory: string): readonly string[];
}

// Whether a change takes `path` away: deletes it, or renames it to another path.
export function removes(change: FileChange, path: string): boolean {
  return (change.status === 'D' && change.path === path) || (change.status === 'R' && change.previous === path);
}

// Whether a change leaves a file at its path.
export function writes(change: FileChange): boolean {
  return change.status !== 'D';
}
