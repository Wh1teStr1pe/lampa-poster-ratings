import { dirname, normalize, join } from 'node:path';

export interface BrokenLink {
  readonly document: string;
  readonly target: string;
}

// GitHub's anchor for a heading: lower case, punctuation removed, spaces as hyphens.
export function headingAnchor(heading: string): string {
  return heading.trim().toLowerCase().replace(/[^a-z0-9 -]/g, '').replace(/ /g, '-');
}

function anchorsOf(text: string): Set<string> {
  return new Set([...text.matchAll(/^#+ (.*)$/gm)].map(match => headingAnchor(match[1] ?? '')));
}

// Code spans and fenced blocks show syntax; they do not link.
function withoutCode(text: string): string {
  return text.replace(/```[\s\S]*?```/g, '').replace(/`[^`\n]*`/g, '');
}

// Relative links whose file is missing, or whose anchor names no heading of the target document.
export function brokenLinks(documents: ReadonlyMap<string, string>, exists: (path: string) => boolean): BrokenLink[] {
  const broken: BrokenLink[] = [];
  for (const [document, text] of documents) {
    for (const match of withoutCode(text).matchAll(/\]\(([^)\s]+)\)/g)) {
      const target = match[1] ?? '';
      if (/^[a-z]+:/i.test(target)) continue;
      const [file = '', anchor] = target.split('#');
      const path = file ? normalize(join(dirname(document), file)) : document;
      const targetText = documents.get(path);
      const missingFile = file !== '' && !exists(path);
      const missingAnchor = anchor !== undefined && targetText !== undefined && !anchorsOf(targetText).has(anchor);
      if (missingFile || missingAnchor) broken.push({ document, target });
    }
  }
  return broken;
}
