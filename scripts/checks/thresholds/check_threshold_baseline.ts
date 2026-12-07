import { report } from '../report';
import { stagedChangeSet } from '../repository_files';
import { thresholdProblems } from './threshold_baseline';

report('Architecture thresholds', thresholdProblems(stagedChangeSet()));
