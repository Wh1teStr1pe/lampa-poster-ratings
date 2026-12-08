export interface TextPosition {
  readonly line: number;
  readonly column: number;
}

// Cyrillic, its supplement and extended blocks A to D, phonetic letters and combining half marks.
const cyrillic = /[\u0400-\u052F\u1C80-\u1C8F\u1D2B\u1D78\u2DE0-\u2DFF\uA640-\uA69F\uFE2E\uFE2F\u{1E030}-\u{1E08F}]/u;

// The first Cyrillic letter of each line that has one.
export function cyrillicPositions(text: string): TextPosition[] {
  return text.split('\n').flatMap((line, index) => {
    const column = [...line].findIndex(character => cyrillic.test(character));
    return column < 0 ? [] : [{ line: index + 1, column: column + 1 }];
  });
}

// The paths with Cyrillic in a directory or file name.
export function cyrillicPaths(paths: readonly string[]): string[] {
  return paths.filter(path => cyrillicPositions(path).length > 0);
}

const utf8 = new TextDecoder('utf-8', { fatal: true });

// The English problems of a file: its bytes are not UTF-8, which cannot be read as text and so is
// reported rather than skipped, or the first Cyrillic letter of each line that has one.
export function englishProblems(path: string, bytes: Uint8Array): string[] {
  let text: string;
  try { text = utf8.decode(bytes); }
  catch { return [path + ': not UTF-8']; }
  return cyrillicPositions(text).map(position => path + ':' + position.line + ':' + position.column);
}
