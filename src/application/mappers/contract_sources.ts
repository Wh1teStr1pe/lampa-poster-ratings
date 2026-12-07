import type { RatingSource } from '../../domain/value_objects/rating_source';

// The sources the public contract carries. The contract has no imports, so this list
// and the check below keep it in step with the domain: a new source fails to compile here.
export const contractSources = Object.freeze(['imdb', 'kp'] as const) satisfies readonly RatingSource[];

type ContractSource = (typeof contractSources)[number];
type Exhaustive = [RatingSource] extends [ContractSource] ? true : never;
const contractCoversEverySource: Exhaustive = true;
void contractCoversEverySource;
