import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Window } from 'happy-dom';
import { presentDetailRatings } from '../../presentation/lampa/presenters/detail_ratings_presenter';
import { drawDetailRatings } from '../../presentation/lampa/views/detail_ratings_view';

for (const cardify of [true, false]) {
  test(cardify ? 'Cardify shows ratings beside the age label' : 'the default theme replaces native scores and preserves its fallback', async () => {
    const win = new Window();
    try {
      const native = '<div class="full-start__rate rate--tmdb"><div>6.0</div><div>TMDB</div></div>';
      win.document.body.innerHTML = '<div class="full-start-new ' + (cardify ? 'cardify' : '') + '"><div class="' +
        (cardify ? 'cardify__right' : 'full-start-new__right') + '"><div class="full-start-new__rate-line">' +
        (cardify ? '' : native) + '<div class="full-start__pg">16+</div><div class="full-start__status">Released</div></div></div></div>';
      const row = win.document.querySelector('.full-start-new__rate-line')!;
      const age = row.querySelector('.full-start__pg')!;
      const draw = (imdb: string | null, kp: string | null) => drawDetailRatings(row as unknown as HTMLElement, presentDetailRatings({ imdb, kp }));
      draw('8.1', '7.9');
      const badges = row.querySelectorAll('[data-lpr-source]');
      assert.equal(badges.length, 2);
      assert.equal(badges[0]?.textContent, 'IMDb 8.1');
      assert.equal(badges[1]?.textContent, 'KP 7.9');
      assert.equal(badges[1]?.nextElementSibling, age);
      assert.equal(age.textContent, '16+');
      assert.ok(row.classList.contains('lpr-detail-active'));
      draw(null, '8.0');
      assert.equal(row.querySelectorAll('[data-lpr-source]').length, 1);
      assert.equal(row.querySelector('[data-lpr-source]'), badges[1]);
      draw(null, null);
      assert.equal(row.classList.contains('lpr-detail-active'), false);
      assert.equal(row.querySelector('[data-lpr-source]'), null);
      if (!cardify) assert.equal(row.querySelector('.rate--tmdb')?.textContent, '6.0TMDB');
    } finally { await win.happyDOM.close(); }
  });
}
