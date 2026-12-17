import type { RatingSource } from '../../domain/value_objects/rating_source';

// The sources the public contract carries. The contract has no imports, so this list
// and the check below keep it in step with the domain: a new source fails to compile here.
const listed = Object.freeze(['imdb', 'kp'] as const) satisfies readonly RatingSource[];
type Unlisted = Exclude<RatingSource, (typeof listed)[number]>;
export const contractSources: [Unlisted] extends [never] ? typeof listed : never = listed;
