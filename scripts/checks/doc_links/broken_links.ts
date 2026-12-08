import { dirname, join, normalize } from 'node:path';

export interface BrokenLink {
  readonly document: string;
  readonly target: string;
}

const fence = /^ {0,3}(`{3,}|~{3,})/;

// The lines outside fenced code blocks; a fenced line becomes empty, so line numbers stay.
function prose(text: string): string[] {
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
const withoutCodeSpans = (line: string) => line.replace(/(`+)(?:(?!\1)[\s\S])*?\1/g, '');

// The quote and list markers before a heading inside a block quote or a list item.
const container = /^(?: {0,3}(?:>|[-*+]|\d{1,9}[.)])[ \t]?)+/;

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

interface LinkTarget {
  // Where the link starts in the document, to report links in order.
  readonly at: number;
  readonly target: string;
  // A reference to a label no definition names.
  readonly undefinedLabel?: boolean;
}

const inlineLink = /\]\(\s*(?:<([^>]+)>|((?:[^()\s]|\([^()\s]*\))+))(?:\s+(?:"[^"]*"|'[^']*'|\([^)]*\)))?\s*\)/g;
const referenceDefinition = /^ {0,3}\[([^\]]+)\]:\s*(?:<([^>]+)>|(\S+))/;
const referenceLink = /\[([^\]]+)\]\[([^\]]*)\]/g;
const htmlTag = /<[a-z][a-z0-9]*\s[^>]*>/gi;
const linkAttribute = /\s(href|src|srcset|poster)=(?:"([^"]*)"|'([^']*)'|([^\s"'>]+))/gi;
const label = (name: string) => name.trim().replace(/\s+/g, ' ').toLowerCase();

// The URLs of an attribute: one, or each candidate of a srcset.
const attributeUrls = (name: string, value: string) => name.toLowerCase() === 'srcset'
  ? value.split(',').map(candidate => candidate.trim().split(/\s+/)[0] ?? '').filter(Boolean)
  : [value];

// Inline links with an optional title, angle-bracket destinations or balanced parentheses.
const inlineTargets = (body: string): LinkTarget[] =>
  [...body.matchAll(inlineLink)].map(match => ({ at: match.index, target: match[1] ?? match[2] ?? '' }));

// The href, src, srcset and poster attributes of HTML tags, whose attributes may span lines.
const htmlTargets = (body: string): LinkTarget[] => [...body.matchAll(htmlTag)].flatMap(tag =>
  [...tag[0].matchAll(linkAttribute)].flatMap(attribute =>
    attributeUrls(attribute[1] ?? '', attribute[2] ?? attribute[3] ?? attribute[4] ?? '')
      .map(url => ({ at: tag.index + attribute.index, target: url }))));

// Reference definitions, also inside lists and quotes, and references to labels no definition names.
function referenceTargets(lines: readonly string[], body: string): LinkTarget[] {
  const found: LinkTarget[] = [];
  const labels = new Set<string>();
  let offset = 0;
  for (const line of lines) {
    const definition = referenceDefinition.exec(line.replace(container, ''));
    if (definition) {
      labels.add(label(definition[1] ?? ''));
      found.push({ at: offset, target: definition[2] ?? definition[3] ?? '' });
    }
    offset += line.length + 1;
  }
  for (const match of body.matchAll(referenceLink)) {
    const name = match[2] || match[1] || '';
    if (!labels.has(label(name))) found.push({ at: match.index, target: '[' + name + ']', undefinedLabel: true });
  }
  return found;
}

// The link destinations of a document's prose, in the order they appear.
function targetsOf(text: string): LinkTarget[] {
  const lines = prose(text).map(withoutCodeSpans);
  const body = lines.join('\n');
  return [...inlineTargets(body), ...htmlTargets(body), ...referenceTargets(lines, body)].sort((first, second) => first.at - second.at);
}

// A percent-encoded path, or the path as written when it is not valid percent-encoding.
function decoded(path: string): string {
  try { return decodeURIComponent(path); }
  catch { return path; }
}

// The paths a link may name: the files in the index and every directory that holds one.
export function existingPaths(files: readonly string[]): Set<string> {
  const paths = new Set(files);
  for (const file of files) for (let directory = dirname(file); directory !== '.'; directory = dirname(directory)) paths.add(directory);
  return paths;
}

// Relative and root-relative links whose file is missing, whose anchor names no heading of the
// target document, or that refer to an undefined label.
export function brokenLinks(documents: ReadonlyMap<string, string>, exists: (path: string) => boolean): BrokenLink[] {
  const broken: BrokenLink[] = [];
  for (const [document, text] of documents) {
    for (const { target, undefinedLabel } of targetsOf(text)) {
      if (undefinedLabel) { broken.push({ document, target }); continue; }
      if (/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(target) || target === '#') continue;
      const [location = '', anchor] = target.split('#');
      const file = decoded(location.split('?')[0] ?? '');
      const fromRoot = file.startsWith('/');
      const path = file ? normalize(fromRoot ? file.slice(1) : join(dirname(document), file)).replace(/\/$/, '') : document;
      const targetText = documents.get(path);
      const missingFile = file !== '' && !exists(path);
      const missingAnchor = anchor !== undefined && anchor !== '' && targetText !== undefined && !headingAnchors(targetText).has(decoded(anchor));
      if (missingFile || missingAnchor) broken.push({ document, target });
    }
  }
  return broken;
}
