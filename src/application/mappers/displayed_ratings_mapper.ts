import type { DisplayedRatings } from '../contracts/poster_ratings';
import type { TitleRatings } from '../dto/title_ratings';
import { contractSources } from './contract_sources';

export function toDisplayedRatings(ratings: TitleRatings, fallback: TitleRatings | null = null): DisplayedRatings {
  return Object.fromEntries(contractSources.map(source => [source, ratings[source] ?? fallback?.[source] ?? null])) as Record<(typeof contractSources)[number], string | null>;
}
