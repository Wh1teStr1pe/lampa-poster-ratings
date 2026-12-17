// Elements and classes the plugin owns inside Lampa views.
export const pluginMarkers = Object.freeze({
  posterBadge: 'lampa-poster-ratings',
  compactBadge: 'lpr-compact',
  posterHasRatings: 'has-poster-ratings',
  posterHasCount: 'lpr-has-count',
  detailScore: 'lpr-detail-score',
  detailActive: 'lpr-detail-active',
  feedRow: 'lpr-feed-row',
  feedMetadata: 'lpr-feed-metadata',
  feedScore: 'lpr-feed-score',
} as const);

// Matches every element the plugin draws, so host observers can recognise their removal.
export const ownedSelector = [pluginMarkers.posterBadge, pluginMarkers.detailScore, pluginMarkers.feedRow, pluginMarkers.feedScore, pluginMarkers.feedMetadata].map(name => '.' + name).join(', ');
