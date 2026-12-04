// The rating providers the plugin understands, in display order.
export const ratingSources = Object.freeze(['imdb', 'kp'] as const);

export type RatingSource = (typeof ratingSources)[number];
