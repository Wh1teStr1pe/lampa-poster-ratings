import { report } from '../report';
import { committedText, stagedModifications, stagedText } from '../repository_files';
import { forbiddenAdrChange } from './accepted_adr_changes';

const problems = stagedModifications('docs/adr/*.md').flatMap(path => {
  const reason = forbiddenAdrChange(committedText(path), stagedText(path));
  return reason ? [path + ': ' + reason] : [];
});
report('Accepted ADRs', problems);
