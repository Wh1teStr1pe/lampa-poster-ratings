import { cyrillicPositions } from '../english/cyrillic_text';

const types = ['feat', 'fix', 'build', 'chore', 'ci', 'docs', 'style', 'refactor', 'perf', 'test'];
const conventional = new RegExp('^(?:' + types.join('|') + ')(?:\\([a-z0-9._/-]+\\))?!?: \\S');
// The whole subjects git and GitHub write for merges, reverts and reapplies, and autosquash
// prefixes before a real subject.
const quoted = "'[^']+'";
const generated = [
  new RegExp('^Merge (?:branch|branches|remote-tracking branch|tag|commit) ' + quoted + '(?:(?:, | and )' + quoted + ')*(?: of \\S+)?(?: into \\S+)?$'),
  /^Merge pull request #\d+ from \S+$/,
  /^(?:Revert|Reapply) ".+"$/,
];
const autosquash = /^(?:fixup|squash|amend)! /;
const changesBehaviour = /^(?:feat|fix)(?:\(|!|:)/;
const evidence = /^(?:Red before|No test): \S/;
// Where git's editor template starts: its scissors line or its first sentence.
const template = /^# (?:-+ >8 -+$|Please enter the commit message)/;

function subjectProblem(subject: string): string | null {
  const real = subject.replace(autosquash, '');
  if (generated.some(pattern => pattern.test(real)) || conventional.test(real)) return null;
  return 'the subject must follow Conventional Commits: <type>[(scope)][!]: <description>, with a type of '
    + types.join(', ') + ' and a lower case scope';
}

// The problems of a commit message as the commit-msg hook receives it. git keeps comment lines
// of a -m message and strips them after an editor, and the hook cannot tell which: the message
// must start with its subject, comment lines carry no evidence, and every line must be English.
// The template git appends for an editor, from its first sentence or scissors line on, is skipped.
export function commitMessageProblems(raw: string): string[] {
  const all = raw.replace(/\r\n/g, '\n').split('\n');
  const end = all.findIndex(line => template.test(line));
  const lines = end === -1 ? all : all.slice(0, end);
  const first = lines.findIndex(line => line.trim() !== '');
  const subject = lines[first] ?? '';
  if (subject.startsWith('#')) return ['the message starts with a comment; start it with the subject'];
  const content = lines.filter(line => !line.startsWith('#'));
  const problems: string[] = [];
  const subjectIssue = subjectProblem(subject);
  if (subjectIssue) problems.push(subjectIssue);
  if (changesBehaviour.test(subject) && !content.some(line => evidence.test(line))) {
    problems.push('a feat or fix states how its test failed before the change ("Red before: <test> failed because <reason>") '
      + 'or why no honest test is possible ("No test: <reason>")');
  }
  const english = cyrillicPositions(lines.join('\n')).map(position => position.line + ':' + position.column);
  if (english.length > 0) problems.push('the message must be English; Cyrillic at ' + english.join(', '));
  return problems;
}
