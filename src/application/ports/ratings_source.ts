import type { MediaKey, Ratings } from '../../domain/value_objects/ratings';

export interface RatingsSource {
  // A successful lookup may contain two missing scores. A failed lookup rejects.
  fetch(media: MediaKey): Promise<Ratings>;
}
