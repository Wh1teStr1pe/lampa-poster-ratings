import { dirname, join, normalize } from 'node:path';
import { container, endsBlock, headingAnchors, htmlAnchors, prose, withoutCodeSpans } from './markdown_prose';

export { headingAnchors } from './markdown_prose';

export interface BrokenLink {
  readonly document: string;
  readonly target: string;
}

interface LinkTarget {
  // Where the link starts in the document, to report links in order.
  readonly at: number;
  readonly target: string;
  // A reference to a label no definition names.
  readonly undefinedLabel?: boolean;
}

const inlineLink = /\]\(\s*(?:<([^>]+)>|((?:[^()\s]|\([^()\s]*\))+))(?:\s+(?:"[^"]*"|'[^']*'|\([^)]*\)))?\s*\)/g;
// A definition, not a footnote; it cannot continue a paragraph.
const referenceDefinition = /^ {0,3}\[([^\]^][^\]]*)\]:\s*(?:<([^>]+)>|(\S+))/;
const footnote = /^ {0,3}\[\^[^\]]+\]:/;
// A full or collapsed reference, not an index such as arr[i][j] right after a word.
const referenceLink = /(?<![\w\]])\[([^\]^][^\]]*)\]\[([^\]]*)\]/g;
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
  let blockStart = true;
  for (const line of lines) {
    const content = line.replace(container, '');
    const definition: RegExpExecArray | null = blockStart || content !== line ? referenceDefinition.exec(content) : null;
    blockStart = definition !== null || footnote.test(content) || endsBlock(content);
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

// The anchors GitHub gives a document: its headings, the ids and names of its HTML, and top.
const anchorsOf = (text: string) => new Set([...headingAnchors(text), ...htmlAnchors(text), 'top']);

// A percent-encoded path, or the path as written when it is not valid percent-encoding.
function decoded(path: string): string {
  try { return decodeURIComponent(path); }
  catch { return path; }
}

// The paths a link may name: the files in the index and every directory that holds one.
export function existingPaths(files: readonly string[]): Set<string> {
  const paths = new Set(files);
  // The walk stops at a directory already added, so also at '/', which is its own dirname.
  for (const file of files) for (let directory = dirname(file); !paths.has(directory) && directory !== '.'; directory = dirname(directory)) paths.add(directory);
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
      const missingFile = file !== '' && path !== '.' && !exists(path);
      const missingAnchor = anchor !== undefined && anchor !== '' && targetText !== undefined && !anchorsOf(targetText).has(decoded(anchor));
      if (missingFile || missingAnchor) broken.push({ document, target });
    }
  }
  return broken;
}
