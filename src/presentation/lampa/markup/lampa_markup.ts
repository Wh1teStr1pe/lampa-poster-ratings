// Lampa's markup that the plugin reads or works around, in one place for host and views.
export const lampaMarkup = {
  poster: '.card',
  detailHeader: '.full-start-new',
  posterRatings: '.card__view',
  posterNativeVote: '.card__vote',
  detailRatings: '.full-start-new__rate-line',
  detailLabels: '.full-start__pg, .full-start__status',
  detailNativeScores: ['rate--tmdb'],
  collection: '.card--collection',
  activity: '.activity',
  activeActivity: 'activity--active',
} as const;
