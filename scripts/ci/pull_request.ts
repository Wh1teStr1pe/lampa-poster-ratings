import { spawnSync } from 'node:child_process';
import { checkProposal, repository } from './pull_policy';

function issueExists(number: string) {
  const response = spawnSync('gh', ['api', 'repos/' + repository + '/issues/' + number, '--jq',
    'if has("pull_request") then "PR" else .number end'], { encoding: 'utf8' });
  return response.status === 0 && response.stdout.trim() === number;
}

const { AUTHOR, HEAD_REPO, BRANCH, TITLE, BODY, HISTORY } = process.env;
if (!AUTHOR || !HEAD_REPO || !BRANCH || !TITLE || !HISTORY) throw Error('Missing PR event metadata');
checkProposal({ author: AUTHOR, head: HEAD_REPO, branch: BRANCH, title: TITLE, body: BODY ?? '', history: HISTORY }, issueExists);
