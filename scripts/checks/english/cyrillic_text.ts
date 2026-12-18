export interface TextPosition {
  readonly line: number;
  readonly column: number;
}

// Cyrillic, its supplement and extended blocks A to D, phonetic letters and combining half marks.
const cyrillic = /[\u0400-\u052F\u1C80-\u1C8F\u1D2B\u1D78\uA640-\uA69F\u{1E030}-\u{1E08F}]|[\u2DE0-\u2DFF\uFE2E-\uFE2F]/u;

// The first Cyrillic letter of each line that has one.
export function cyrillicPositions(text: string): TextPosition[] {
  return text.split('\n').flatMap((line, index) => {
    const column = Array.from(line).findIndex(character => cyrillic.test(character));
    return column < 0 ? [] : [{ line: index + 1, column: column + 1 }];
  });
}

// The paths with Cyrillic in a directory or file name.
export function cyrillicPaths(paths: readonly string[]): string[] {
  return paths.filter(path => cyrillicPositions(path).length > 0);
}

const utf8 = new TextDecoder('utf-8', { fatal: true });

// Only complete translation entries may contain Cyrillic. Keep line numbers for diagnostics.
const localizedValue = /^[ \t]*(?:ru|uk|be|bg): "[^"\\\r\n]*",?[ \t]*\r?$/gm;

export function englishProblems(path: string, bytes: Uint8Array): string[] {
  let text: string;
  try { text = utf8.decode(bytes); }
  catch { return [path + ': not UTF-8']; }
  if (/^(?:site\/i18n\/(?:ru|uk|be|bg)\.json|docs\/i18n\/README\.(?:ru|uk|be|bg)\.md)$/.test(path)) return [];
  if (path === 'src/presentation/lampa/settings/settings_translations.ts' || path === 'ratemify.js') {
    text = text.replace(localizedValue, '');
  }
  return cyrillicPositions(text).map(position => path + ':' + position.line + ':' + position.column);
}
