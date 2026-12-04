export const badgeStyle = '.has-poster-ratings > .card__vote{display:none!important}' +
  '.lampa-poster-ratings{position:absolute;z-index:2;top:.35em;right:.35em;padding:.25em .4em;' +
  'background:#171717;color:white;border-radius:.25em;font-size:.85em;line-height:1.2;white-space:nowrap;pointer-events:none}';

export const detailStyle = '.lpr-detail-active > .rate--tmdb,.lpr-detail-active > .rate--imdb,' +
  '.lpr-detail-active > .rate--kp{display:none!important}' +
  '.lpr-detail-score{display:inline-flex;align-items:center;flex:none;white-space:nowrap;' +
  'padding:.15em .4em;border-radius:.25em;background:rgba(0,0,0,.45);color:#fff}';

// Elements the plugin owns inside Lampa views. Host observers ignore their own changes by these markers.
export const ownedSelector = '.lampa-poster-ratings, [data-lpr-source]';
