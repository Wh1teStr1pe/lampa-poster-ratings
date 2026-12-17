import { prose } from '../checks/doc_links/markdown_prose';
import { commitMessageProblems } from '../checks/commit_message/commit_message';

export interface Proposal {
  readonly author: string;
  readonly head: string;
  readonly branch: string;
  readonly title: string;
  readonly body: string;
  readonly history: string;
}

const owner = '66954477';
export const repository = 'Wh1teStr1pe/lampa-poster-ratings';
const branchPattern = /^(feat|fix|build|chore|ci|docs|style|refactor|perf|test)\/(?:(\d+)\/)?[a-z0-9]+(?:-[a-z0-9]+)*$/;
const breaking = /^(?:\w+(?:\([^)]*\))?!:|BREAKING[ -]CHANGE: )/m;

function checkBranch(pr: Proposal, issueExists: (id: string) => boolean) {
  if (pr.author === '49699333' && pr.head === repository && /^dependabot\/(bun|github_actions)\//.test(pr.branch)) return;
  const match = branchPattern.exec(pr.branch);
  if (!match) throw Error('Invalid branch name');
  const issue = match[2];
  if (!issue && pr.author === owner) return;
  if (!issue || issue.startsWith('0') || !issueExists(issue)) throw Error('Reference a real repository issue');
  if (!new RegExp('^(Closes|Refs) #' + issue + '[ \\t]*$', 'im').test(pr.body)) throw Error('Link the issue with Closes or Refs');
}

// Check the prospective squash message as well as the separate commits checked by prek.
export function checkProposal(input: Proposal, issueExists: (id: string) => boolean) {
  const pr = { ...input, body: prose(input.body.replace(/<!--[\s\S]*?(?:-->|$)/g, ' ')).join('\n') };
  checkBranch(pr, issueExists);
  const message = pr.title + '\n\n' + pr.body;
  const problems = commitMessageProblems(message, false);
  if (problems.length) throw Error(problems.join('\n'));
  if (/^(?:fixup|squash|amend)! /.test(pr.title)) throw Error('Invalid squash subject');
  if (/^(fix|feat)\b/.test(pr.title)) {
    if (!/^Red before: \S/m.test(pr.body)) throw Error('Include Red before: evidence');
    if (!/^Green after: \S/m.test(pr.body)) throw Error('Include Green after: evidence');
  }
  checkVersion(pr);
}

const internal = /^\w+\((checks|architecture|hooks|ci)\):/;
function checkVersion(pr: Proposal) {
  if (breaking.test(pr.title) || /^BREAKING[ -]CHANGE: \S/m.test(pr.body)) return;
  if (breaking.test(pr.history)) throw Error('Squash must preserve breaking changes');
  const changes = pr.history.split('\n').filter(line => !internal.test(line));
  const feature = changes.some(line => /^feat[:(]/.test(line));
  const patch = changes.some(line => /^(fix|perf)[:(]/.test(line));
  if ((feature || patch) && internal.test(pr.title)) throw Error('Internal scope would hide a release');
  if (feature && !/^feat\b/.test(pr.title)) throw Error('Squash must preserve feat');
  if (patch && !/^(fix|perf|feat)\b/.test(pr.title)) throw Error('Squash must preserve a fix');
}
