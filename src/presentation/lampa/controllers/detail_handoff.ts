import type { CardRatingsInput, DisplayedRatings } from '../../../application/contracts/poster_ratings';

// One transition, no subscriptions or host nodes. The application validates the
// source identity before using these values as display-only fallbacks.
export function createDetailHandoff() {
  let detail: CardRatingsInput['inline'];
  let sidebar: CardRatingsInput['inline'];

  return {
    displayed(input: CardRatingsInput | null, ratings: DisplayedRatings) {
      sidebar = undefined;
      if (!input) {
        detail = undefined;
        return;
      }
      const { type, catalogId, tmdbId, catalog } = input;
      detail = { ...ratings, owner: { type, catalogId, tmdbId, catalog } };
    },
    advance: () => {
      sidebar = detail;
      detail = undefined;
    },
    reset: () => {
      detail = undefined;
      sidebar = undefined;
    },
    forSidebar(input: CardRatingsInput | null): CardRatingsInput | null {
      return input && sidebar ? { ...input, inline: sidebar } : input;
    },
  };
}
