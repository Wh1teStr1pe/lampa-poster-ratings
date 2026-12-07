import { report } from '../report';
import { stagedPaths } from '../repository_files';
import { boundaryChangeWithoutAdr } from './boundary_change_adr';

const problem = boundaryChangeWithoutAdr(stagedPaths());
report('Boundary ADR', problem ? [problem] : []);
