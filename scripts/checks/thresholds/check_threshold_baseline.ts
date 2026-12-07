import { report } from '../report';
import { committedText, stagedChanges, stagedText } from '../repository_files';
import { raisedThresholds } from './threshold_baseline';

const thresholds = 'src/tests/support/architecture_thresholds.ts';

// A deleted or renamed file removes every threshold it held.
const problems = stagedChanges(thresholds).flatMap(change => {
  const committed = committedText(thresholds);
  if (committed === null) return [];
  const removed = change.status === 'D' || (change.status === 'R' && change.previous === thresholds);
  return raisedThresholds(committed, removed ? '' : stagedText(thresholds));
});
report('Architecture thresholds', problems);
