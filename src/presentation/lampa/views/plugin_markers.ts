// Elements and classes the plugin owns inside Lampa views.
export const pluginMarkers = Object.freeze({
  posterBadge: 'lampa-poster-ratings',
  posterHasRatings: 'has-poster-ratings',
  detailScore: 'lpr-detail-score',
  detailActive: 'lpr-detail-active',
  detailSourceAttribute: 'data-lpr-source',
} as const);

// Matches every element the plugin draws, so host observers can recognise their removal.
export const ownedSelector = '.' + pluginMarkers.posterBadge + ', [' + pluginMarkers.detailSourceAttribute + ']';
