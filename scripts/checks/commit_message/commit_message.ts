import { cyrillicPositions } from '../english/cyrillic_text';

const types = ['feat', 'fix', 'build', 'chore', 'ci', 'docs', 'style', 'refactor', 'perf', 'test'];
const conventional = new RegExp('^(?:' + types.join('|') + ')(?:\\([a-z0-9._/-]+\\))?!?: \\S');
// The whole subjects git and GitHub write for merges, reverts and reapplies, and autosquash
// prefixes before a real subject. A merge subject counts only for a commit that merges, and a
// revert subject only with the line git writes under it.
const quoted = "'[^']+'";
const mergeSubjects = [
  new RegExp('^Merge (?:branch|branches|remote-tracking branch|tag|commit) ' + quoted + '(?:(?:, | and )' + quoted + ')*(?: of \\S+)?(?: into \\S+)?$'),
  /^Merge pull request #\d+ from \S+$/,
];
const revertSubject = /^(?:Revert|Reapply) ".+"$/;
const revertLine = /^This reverts commit [0-9a-f]{7,40}\.?$/;
// The revert of a merge names the commit and, on the next line, the parent it keeps.
const mergeRevertLines = [/^This reverts commit [0-9a-f]{7,40}, reversing$/, /^changes made to [0-9a-f]{7,40}\.$/] as const;
const autosquash = /^(?:fixup|squash|amend)! /;
const changesBehaviour = /^(?:feat|fix)(?:\(|!|:)/;
const evidence = /^(?:Red before|No test): \S/;
// git's editor template: everything below its scissors line, or its first sentence when only
// comments follow. With -m git keeps such lines, so a marker followed by text is no template.
const scissors = /^# -+ >8 -+$/;
const scissorsNote = '# Do not modify or remove the line above.';
const templateStart = /^# Please enter the commit message/;

function templateIndex(lines: readonly string[]): number {
  return lines.findIndex((line, index) =>
    (scissors.test(line) && lines[index + 1] === scissorsNote) ||
    (templateStart.test(line) && lines.slice(index).every(rest => rest.startsWith('#') || rest.trim() === '')));
}

function subjectProblem(subject: string, content: readonly string[], merge: boolean): string | null {
  const real = subject.replace(autosquash, '');
  if (conventional.test(real)) return null;
  if (merge && mergeSubjects.some(pattern => pattern.test(real))) return null;
  const revertLines = content.some((line, index) => revertLine.test(line) ||
    (mergeRevertLines[0].test(line) && mergeRevertLines[1].test(content[index + 1] ?? '')));
  if (revertSubject.test(real) && revertLines) return null;
  return 'the subject must follow Conventional Commits: <type>[(scope)][!]: <description>, with a type of '
    + types.join(', ') + ' and a lower case scope';
}

// The problems of a commit message as the commit-msg hook receives it. git keeps comment lines
// of a -m message and strips them after an editor, and the hook cannot tell which: the message
// must start with its subject, comment lines carry no evidence, and every line must be English.
// The template git appends for an editor, from its first sentence or scissors line on, is skipped.
// `merge` says whether the commit merges two or more parents.
export function commitMessageProblems(raw: string, merge = false): string[] {
  const all = raw.replace(/\r\n/g, '\n').split('\n');
  const end = templateIndex(all);
  const lines = end === -1 ? all : all.slice(0, end);
  const first = lines.findIndex(line => line.trim() !== '');
  const subject = lines[first] ?? '';
  if (subject.startsWith('#')) return ['the message starts with a comment; start it with the subject'];
  const content = lines.filter(line => !line.startsWith('#'));
  const problems: string[] = [];
  const subjectIssue = subjectProblem(subject, content, merge);
  if (subjectIssue) problems.push(subjectIssue);
  if (changesBehaviour.test(subject) && !content.some(line => evidence.test(line))) {
    problems.push('a feat or fix states how its test failed before the change ("Red before: <test> failed because <reason>") '
      + 'or why no honest test is possible ("No test: <reason>")');
  }
  const english = cyrillicPositions(lines.join('\n')).map(position => position.line + ':' + position.column);
  if (english.length > 0) problems.push('the message must be English; Cyrillic at ' + english.join(', '));
  return problems;
}
