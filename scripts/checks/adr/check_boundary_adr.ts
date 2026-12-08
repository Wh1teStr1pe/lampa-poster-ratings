import { report } from '../report';
import { stagedChangeSet } from '../repository_files';
import { boundaryChangeWithoutAdr } from './boundary_change_adr';

const problem = boundaryChangeWithoutAdr(stagedChangeSet());
report('Boundary ADR', problem ? [problem] : []);
