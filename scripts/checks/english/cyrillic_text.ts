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
