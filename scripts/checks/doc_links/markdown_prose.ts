// The prose of a Markdown document and the anchors GitHub gives its headings.

const fence = /^ {0,3}(`{3,}|~{3,})/;

// The lines outside fenced code blocks; a fenced line becomes empty, so line numbers stay.
export function prose(text: string): string[] {
  let open: string | null = null;
  return text.replace(/\r\n?/g, '\n').split('\n').map(line => {
    const marker = fence.exec(line)?.[1];
    if (open === null && marker) { open = marker; return ''; }
    if (open !== null) {
      if (marker && marker[0] === open[0] && marker.length >= open.length) open = null;
      return '';
    }
    return line;
  });
}

// Inline code spans of any number of backticks show syntax; they do not link.
export const withoutCodeSpans = (line: string) => line.replace(/(`+)(?:(?!\1)[\s\S])*?\1/g, '');

// The quote and list markers before a heading inside a block quote or a list item.
export const container = /^(?: {0,3}(?:>|[-*+]|\d{1,9}[.)])[ \t]?)+/;

const entities: Readonly<Record<string, string>> = Object.freeze({ amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' });

// The text an HTML entity stands for; an unknown entity stays as written.
const withoutEntities = (text: string) => text.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (entity, name: string) => {
  if (name.startsWith('#')) return String.fromCodePoint(Number(name[1]?.toLowerCase() === 'x' ? '0' + name.slice(1) : name.slice(1)));
  return entities[name.toLowerCase()] ?? entity;
});

// Emphasis marks around words, but not underscores inside a word such as snake_case.
const withoutEmphasis = (text: string) =>
  text.replace(/(^|[^\p{L}\p{N}])([*_]{1,3})(?=\S)(.+?)(?<=\S)\2(?![\p{L}\p{N}])/gu, '$1$3');

// GitHub's anchors for the ATX headings of a document: inline markup and emphasis removed,
// entities decoded, lower case, punctuation other than hyphens and underscores dropped, spaces as
// hyphens, repeats numbered.
export function headingAnchors(text: string): Set<string> {
  const seen = new Map<string, number>();
  const anchors = new Set<string>();
  for (const line of prose(text)) {
    const heading = /^ {0,3}#{1,6}[ \t]+(.*?)(?:[ \t]+#+)?[ \t]*$/.exec(line.replace(container, ''))?.[1];
    if (heading === undefined) continue;
    const plain = withoutEntities(withoutEmphasis(heading.replace(/<[^>]*>/g, '')
      .replace(/!?\[([^\]]*)\](?:\([^)]*\)|\[[^\]]*\])/g, '$1').replace(/`/g, '')));
    const base = plain.toLowerCase().replace(/[^\p{L}\p{N}\p{M} _-]/gu, '').replace(/ /g, '-');
    const count = seen.get(base) ?? 0;
    seen.set(base, count + 1);
    anchors.add(count === 0 ? base : base + '-' + count);
  }
  return anchors;
}
