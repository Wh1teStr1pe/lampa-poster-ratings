import { report } from '../report';
import { stagedChangeSet } from '../repository_files';
import { acceptedAdrProblems } from './accepted_adr_changes';

report('Accepted ADRs', acceptedAdrProblems(stagedChangeSet()));
