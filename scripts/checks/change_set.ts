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

// Whether a change leaves a file at its path.
export function writes(change: FileChange): boolean {
  return change.status !== 'D';
}

// The lines of an ADR that a change writes: lines the file did not have before, without its status
// line, whose links name the ADRs that amend it rather than what it decides.
export function writtenAdrLines(set: ChangeSet, path: string): string {
  const before = new Set((set.before(path) ?? '').split('\n'));
  return (set.after(path) ?? '').split('\n').filter(line => !before.has(line) && !/^Status: /.test(line)).join('\n');
}
