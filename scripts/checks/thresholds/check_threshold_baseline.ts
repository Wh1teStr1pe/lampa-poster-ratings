import { report } from '../report';
import { committedText, stagedModifications, stagedText } from '../repository_files';
import { raisedThresholds } from './threshold_baseline';

const thresholds = 'src/tests/support/architecture_thresholds.ts';
const changed = stagedModifications(thresholds).length > 0;
report('Architecture thresholds', changed ? raisedThresholds(committedText(thresholds), stagedText(thresholds)) : []);
