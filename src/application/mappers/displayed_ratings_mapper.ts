import type { DisplayedRatings } from '../contracts/poster_ratings';
import type { TitleRatings } from '../dto/title_ratings';
import { contractSources } from './contract_sources';

export function toDisplayedRatings(ratings: TitleRatings): DisplayedRatings {
  return Object.fromEntries(contractSources.map(source => [source, ratings[source]])) as Record<(typeof contractSources)[number], string | null>;
}
