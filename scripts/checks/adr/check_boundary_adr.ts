import { report } from '../report';
import { stagedChangeSet } from '../repository_files';
import { boundaryChangeWithoutAdr } from './boundary_change_adr';

const problem = boundaryChangeWithoutAdr(stagedChangeSet().changes('.'));
report('Boundary ADR', problem ? [problem] : []);
