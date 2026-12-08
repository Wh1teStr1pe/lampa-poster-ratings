import { acceptedAdrProblems } from './adr/accepted_adr_changes';
import { boundaryChangeWithoutAdr } from './adr/boundary_change_adr';
import type { ChangeSet } from './change_set';
import { thresholdProblems } from './thresholds/threshold_baseline';

// A rule that judges one change: the staged index on commit, and each pushed commit on push.
export interface ChangeRule {
  // The name its command reports under.
  readonly name: string;
  problems(set: ChangeSet): readonly string[];
}

const boundary = (set: ChangeSet) => {
  const problem = boundaryChangeWithoutAdr(set);
  return problem ? [problem] : [];
};

// Every rule of a change, keyed by the hook that runs it on commit. The push check runs them all,
// so a rule added here is checked in both places.
export const changeRules = Object.freeze({
  'accepted-adrs': Object.freeze<ChangeRule>({ name: 'Accepted ADRs', problems: acceptedAdrProblems }),
  'threshold-baseline': Object.freeze<ChangeRule>({ name: 'Architecture thresholds', problems: thresholdProblems }),
  'boundary-adr': Object.freeze<ChangeRule>({ name: 'Boundary ADR', problems: boundary }),
});
