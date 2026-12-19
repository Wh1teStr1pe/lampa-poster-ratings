import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { appendFileSync, readFileSync } from 'node:fs';
import { blobIndex, cardifyLink, publishedLink } from './upstream_content';
import { baseline, report, requestTimeout, upstream } from './upstream_revisions';

const target = upstream(process.argv[2]);
const reviewed = baseline(target, JSON.parse(readFileSync('.github/ci/upstream-revisions.json', 'utf8')));

function query(path: string, field: string, timeout = requestTimeout()) {
  const response = spawnSync('gh', ['api', 'repos/' + target.repo + '/' + path, '--jq', field], {
    encoding: 'utf8', timeout, maxBuffer: 8 * 1024 * 1024,
  });
  return response.status === 0 ? response.stdout.trim() : '';
}

function revision(path: string) {
  const value = query(path, '.sha');
  return /^[a-f0-9]{40}$/.test(value) ? value : null;
}

// Resolve the branch once. A moving main must never mix revisions within one report.
const head = revision('commits/main');
const observed = new Map<string, string>();
if (head) {
  const index = blobIndex(query('git/trees/' + head + '?recursive=1', '.'));
  for (const path of target.paths) {
    const blob = index.get(path === cardifyLink ? 'extensions.json' : path);
    if (!blob) continue;
    // The large Lampa bundle gets extra time within the five-minute job budget.
    const encoded = query('git/blobs/' + blob, '.content', requestTimeout(path)).replace(/\s/g, '');
    const bytes = Buffer.from(encoded, 'base64');
    if (!bytes.length || bytes.toString('base64') !== encoded) continue;
    // The catalog URL is data. Never follow it or write its untrusted value to Actions.
    const value = path === cardifyLink ? publishedLink(bytes.toString('utf8')) : bytes;
    if (value !== null) observed.set(path, createHash('sha256').update(value).digest('hex'));
  }
}
const { summary, warnings } = report(target, reviewed, head, observed);
for (const warning of warnings) console.log('::warning title=' + target.name + ' upstream::' + warning);
if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, summary);
else console.log(summary);
