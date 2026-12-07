import { basename } from 'node:path';
import { writes, type ChangeSet } from '../change_set';

const statusLine = /^Status: /;
// Any line that names a status, however it is written.
const anyStatus = /^\W*status\W*:/i;
const validStatus = /^Status: (?:Proposed|Accepted|Superseded by \[\d{4}\]\(\d{4}-[^)]+[.]md\))(?:, .+)?$/;
// Accepted and superseded ADRs are settled; only a proposed one may still change.
const settled = /^\W*status\W*:\W*(?:accepted|superseded)/im;
const decisionRecord = /^\d{4}-.+[.]md$/;
const supersededBy = /^Status: Superseded by \[\d{4}\]\(\d{4}-[^)]+[.]md\)/;
const adrLinks = (line: string) => [...line.matchAll(/\]\((\d{4}-[^)]+[.]md)\)/g)].map(match => match[1] ?? '');

// A status line may keep its text and add a note, or become "Superseded by [NNNN](...)".
// Either way it links a new ADR that exists.
function statusChangeProblem(before: string, after: string, adrExists: (name: string) => boolean): string | null {
  if (!after.startsWith(before.trimEnd()) && !supersededBy.test(after)) {
    return 'the status may only gain a note or become "Superseded by [NNNN](NNNN-name.md)"';
  }
  const links = adrLinks(after);
  if (!links.some(link => !before.includes(link))) return 'a status change names the ADR that amends or supersedes it';
  const missing = links.filter(link => !adrExists(link));
  return missing.length > 0 ? 'the status links a missing ADR: ' + missing.join(', ') : null;
}

// An accepted ADR is never rewritten, renamed or removed; a later ADR supersedes or amends it.
// Only its status line may change, to link that ADR. `after` is null for a removed or renamed ADR;
// `adrExists` answers for a file name in the same directory. Returns why a change is forbidden, or null.
export function forbiddenAdrChange(before: string | null, after: string | null, adrExists: (name: string) => boolean): string | null {
  if (before === null || !settled.test(before)) return null;
  if (after === null) return 'an accepted ADR cannot be removed or renamed; supersede it with a new ADR';
  const old = before.split('\n');
  const next = after.split('\n');
  for (let index = 0; index < Math.max(old.length, next.length); index++) {
    const was = old[index] ?? '';
    const now = next[index] ?? '';
    if (was === now) continue;
    const where = 'line ' + (index + 1) + ' of an accepted ADR changed: ';
    if (!statusLine.test(was) || !statusLine.test(now)) return where + 'record the change in a new ADR';
    const problem = statusChangeProblem(was, now, adrExists);
    if (problem) return where + problem;
  }
  return null;
}

// Why an ADR's status is not one line in the documented form, or null.
export function adrStatusProblem(text: string): string | null {
  const lines = text.split('\n').filter(line => anyStatus.test(line));
  if (lines.length !== 1) return 'an ADR has exactly one status line; found ' + lines.length;
  return validStatus.test(lines[0] ?? '') ? null
    : 'the status reads "Status: Proposed", "Status: Accepted" or "Status: Superseded by [NNNN](NNNN-name.md)", optionally followed by ", <note>"';
}

// The ADR problems of a change: a new or changed ADR has a valid status, and a settled one keeps its body.
export function acceptedAdrProblems(set: ChangeSet): string[] {
  const adrs = new Set(set.filesIn('docs/adr').map(path => basename(path)));
  return set.changes('docs/adr').flatMap(change => {
    const problems: string[] = [];
    const after = writes(change) ? set.after(change.path) : null;
    if (after !== null && decisionRecord.test(basename(change.path))) {
      const status = adrStatusProblem(after);
      if (status) problems.push(change.path + ': ' + status);
    }
    if (change.status !== 'A') {
      const committed = change.previous ?? change.path;
      const removed = change.status === 'D' || change.status === 'R';
      const reason = forbiddenAdrChange(set.before(committed), removed ? null : after, name => adrs.has(name));
      if (reason) problems.push(committed + ': ' + reason);
    }
    return problems;
  });
}
