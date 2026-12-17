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

// A line after which a new block starts, so a reference definition may follow: a blank line (fenced
// code is blank in the prose), an ATX heading, a setext underline or thematic break, or HTML.
export const endsBlock = (line: string) =>
  line.trim() === '' || /^ {0,3}(?:#{1,6}(?:[ \t]|$)|(?:=+|(?:-[ \t]*){3,}|(?:\*[ \t]*){3,}|(?:_[ \t]*){3,})$|<)/.test(line);

// Inline code spans of any number of backticks show syntax; they do not link.
export const withoutCodeSpans = (line: string) => line.replace(/(`+)(?:(?!\1)[\s\S])*?\1/g, '');

// The quote and list markers before a heading inside a block quote or a list item.
export const container = /^(?: {0,3}(?:>|[-*+]|\d{1,9}[.)])[ \t]?)+/;

const entities: Readonly<Record<string, string>> = Object.freeze({ amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' });

// The text an HTML entity stands for; an unknown entity stays as written.
const withoutEntities = (text: string) => text.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (entity, name: string) => {
  if (name.startsWith('#')) {
    const value = Number(name[1]?.toLowerCase() === 'x' ? '0' + name.slice(1) : name.slice(1));
    return value <= 0x10ffff ? String.fromCodePoint(value) : entity;
  }
  return entities[name.toLowerCase()] ?? entity;
});

// Emphasis marks around words, but not underscores inside a word such as snake_case.
const withoutEmphasis = (text: string) =>
  text.replace(/(^|[^\p{L}\p{N}])([*_]{1,3})(?=\S)(.+?)(?<=\S)\2(?![\p{L}\p{N}])/gu, '$1$3');

const quote = /^(?: {0,3}>[ \t]?)+/;
const underline = /^ {0,3}(?:=+|-+)[ \t]*$/;

// The lines after YAML front matter, which opens and closes with "---" on the first lines.
function withoutFrontMatter(lines: readonly string[]): readonly string[] {
  if (lines[0] !== '---') return lines;
  const end = lines.findIndex((line, index) => index > 0 && (line === '---' || line === '...'));
  return end === -1 ? lines : lines.slice(end + 1);
}

// A removed inner tag may expose an outer one. Each pass strictly shortens the heading.
function headingText(value: string) {
  let previous: string;
  do {
    previous = value;
    value = value.replace(/<[^<>]*>/g, '');
  } while (previous !== value);
  return value;
}

// The text of each ATX or setext heading, also inside quotes and lists. A setext underline ends a
// paragraph of one or more lines; a paragraph of a list item and an underline after a blank line
// make no heading.
function headings(lines: readonly string[]): string[] {
  const found: string[] = [];
  let paragraph: string[] = [];
  let listItem = false;
  for (const line of withoutFrontMatter(lines)) {
    const content = line.replace(container, '');
    const atx = /^ {0,3}#{1,6}[ \t]+(.*?)(?:[ \t]+#+)?[ \t]*$/.exec(content)?.[1];
    const quoted = line.replace(quote, '');
    if (atx !== undefined) found.push(atx);
    else if (underline.test(quoted) && paragraph.length > 0 && !listItem) found.push(paragraph.join(' '));
    else if (!endsBlock(quoted)) {
      if (paragraph.length === 0) listItem = content !== quoted;
      paragraph.push(content.trim());
      continue;
    }
    paragraph = [];
  }
  return found;
}

// GitHub's anchors for the headings of a document: inline markup and emphasis removed, entities
// decoded, lower case, punctuation other than hyphens and underscores dropped, spaces as hyphens.
// A repeat gets the first free number, as github-slugger counts them.
export function headingAnchors(text: string): Set<string> {
  const seen = new Map<string, number>();
  const anchors = new Set<string>();
  for (const heading of headings(prose(text))) {
    const plain = withoutEntities(withoutEmphasis(headingText(heading)
      .replace(/!?\[([^\]]*)\](?:\([^)]*\)|\[[^\]]*\])/g, '$1').replace(/`/g, '')));
    const base = plain.toLowerCase().replace(/[^\p{L}\p{N}\p{M} _-]/gu, '').replace(/ /g, '-');
    let anchor = base;
    let count = seen.get(base) ?? 0;
    while (seen.has(anchor)) {
      count += 1;
      anchor = base + '-' + count;
    }
    if (anchor !== base) seen.set(base, count);
    seen.set(anchor, 0);
    anchors.add(anchor);
  }
  return anchors;
}

// The id and name attributes of the HTML in a document's prose, outside code spans and comments,
// which GitHub keeps as anchors.
export function htmlAnchors(text: string): Set<string> {
  const body = prose(text).map(withoutCodeSpans).join('\n').replace(/<!--[\s\S]*?-->/g, ' ');
  return new Set([...body.matchAll(/<[a-z][a-z0-9]*\s[^>]*>/gi)].flatMap(tag =>
    [...tag[0].matchAll(/\s(?:id|name)=(?:"([^"]*)"|'([^']*)'|([^\s"'>]+))/gi)].map(match => match[1] ?? match[2] ?? match[3]!)));
}
