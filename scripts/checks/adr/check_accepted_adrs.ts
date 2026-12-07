import { basename } from 'node:path';
import { report } from '../report';
import { committedText, stagedChanges, stagedText, trackedFiles } from '../repository_files';
import { forbiddenAdrChange } from './accepted_adr_changes';

const adrs = new Set(trackedFiles('docs/adr/*.md').map(path => basename(path)));

// A rename or deletion removes the committed ADR; a new file is checked by review.
const problems = stagedChanges('docs/adr/*.md').filter(change => change.status !== 'A').flatMap(change => {
  const committed = change.previous ?? change.path;
  const removed = change.status === 'D' || change.status === 'R';
  const reason = forbiddenAdrChange(committedText(committed), removed ? null : stagedText(change.path), name => adrs.has(name));
  return reason ? [committed + ': ' + reason] : [];
});
report('Accepted ADRs', problems);
