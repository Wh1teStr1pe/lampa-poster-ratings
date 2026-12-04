import type { MediaKey, Ratings } from '../../domain/value_objects/ratings';

export interface RatingsSource {
  // A successful lookup may omit either score; an omitted score is unknown, not withdrawn.
  // A failed lookup rejects.
  fetch(media: MediaKey): Promise<Ratings>;
}
