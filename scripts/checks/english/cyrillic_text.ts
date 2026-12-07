export interface TextPosition {
  readonly line: number;
  readonly column: number;
}

const cyrillic = /[\u0400-\u052F\u2DE0-\u2DFF\uA640-\uA69F]/;

// The first Cyrillic letter of each line that has one.
export function cyrillicPositions(text: string): TextPosition[] {
  return text.split('\n').flatMap((line, index) => {
    const column = [...line].findIndex(character => cyrillic.test(character));
    return column < 0 ? [] : [{ line: index + 1, column: column + 1 }];
  });
}
