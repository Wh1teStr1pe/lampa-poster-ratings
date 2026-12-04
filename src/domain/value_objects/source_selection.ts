import { ratingSources, type RatingSource } from './rating_source';

// The rating sources a viewer has enabled.
export type SourceSelection = { readonly [source in RatingSource]: boolean };

export function selectsAny(selection: SourceSelection): boolean {
  return ratingSources.some(source => selection[source]);
}
