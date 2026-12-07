import { dirname, join, normalize } from 'node:path';

export interface BrokenLink {
  readonly document: string;
  readonly target: string;
}

const fence = /^ {0,3}(`{3,}|~{3,})/;

// The lines outside fenced code blocks; a fenced line becomes empty, so line numbers stay.
function prose(text: string): string[] {
  let open: string | null = null;
  return text.split('\n').map(line => {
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

// GitHub's anchors for the ATX headings of a document: inline markup removed, lower case,
// punctuation other than hyphens and underscores dropped, spaces as hyphens, repeats numbered.
export function headingAnchors(text: string): Set<string> {
  const seen = new Map<string, number>();
  const anchors = new Set<string>();
  for (const line of prose(text)) {
    const heading = /^ {0,3}#{1,6}[ \t]+(.*?)(?:[ \t]+#+)?[ \t]*$/.exec(line)?.[1];
    if (heading === undefined) continue;
    const plain = heading.replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/`/g, '');
    const base = plain.toLowerCase().replace(/[^\p{L}\p{N}\p{M} _-]/gu, '').replace(/ /g, '-');
    const count = seen.get(base) ?? 0;
    seen.set(base, count + 1);
    anchors.add(count === 0 ? base : base + '-' + count);
  }
  return anchors;
}

// Link destinations: inline links with an optional title, angle-bracket destinations,
// reference definitions and HTML href attributes.
function targetsOf(text: string): string[] {
  return prose(text).map(withoutCodeSpans).flatMap(line => [
    ...[...line.matchAll(/\]\(\s*(?:<([^>]+)>|([^)\s]+))(?:\s+"[^"]*")?\s*\)/g)].map(match => match[1] ?? match[2] ?? ''),
    ...[...line.matchAll(/^ {0,3}\[[^\]]+\]:\s*(?:<([^>]+)>|(\S+))/g)].map(match => match[1] ?? match[2] ?? ''),
    ...[...line.matchAll(/<a\s[^>]*href="([^"]+)"/g)].map(match => match[1] ?? ''),
  ]);
}

// Relative links whose file is missing, or whose anchor names no heading of the target document.
export function brokenLinks(documents: ReadonlyMap<string, string>, exists: (path: string) => boolean): BrokenLink[] {
  const broken: BrokenLink[] = [];
  for (const [document, text] of documents) {
    for (const target of targetsOf(text)) {
      if (/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(target) || target === '#') continue;
      const [location = '', anchor] = target.split('#');
      const file = decodeURIComponent(location.split('?')[0] ?? '');
      const path = file ? normalize(join(dirname(document), file)).replace(/\/$/, '') : document;
      const targetText = documents.get(path);
      const missingFile = file !== '' && !exists(path);
      const missingAnchor = anchor !== undefined && anchor !== '' && targetText !== undefined && !headingAnchors(targetText).has(anchor);
      if (missingFile || missingAnchor) broken.push({ document, target });
    }
  }
  return broken;
}
