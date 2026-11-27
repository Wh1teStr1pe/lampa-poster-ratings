import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { chromium, type Browser } from 'playwright-core';

const fixture = readFileSync(new URL('./fixtures/detail_page.html', import.meta.url), 'utf8');
const bundle = fileURLToPath(new URL('../../../poster-ratings.js', import.meta.url));
let browser: Browser;

before(async () => { browser = await chromium.launch(); });
after(async () => { await browser?.close(); });

for (const theme of ['default', 'Cardify'] as const) {
  test(theme + ' preserves reactions, status and spacing across rating changes', async () => {
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    try {
      await page.setContent(fixture);
      await page.evaluate(theme => {
        const clone = (id: string) => document.querySelector<HTMLTemplateElement>('#' + id)!.content.cloneNode(true);
        const right = document.querySelector('.full-start-new__right')!;
        if (theme === 'Cardify') {
          right.parentElement!.classList.add('cardify');
          const panel = document.createElement('div');
          panel.className = 'cardify__right';
          right.append(panel);
          panel.append(clone('reactions'), clone('row'));
        } else {
          right.append(clone('row'), clone('reactions'));
          right.querySelector('.full-start-new__rate-line')!.prepend(clone('standard-ratings'));
        }
      }, theme);
      const reactions = await page.locator('.full-start-new__reactions').elementHandle();
      const original = await reactions.evaluate(el => el.outerHTML);
      await page.addScriptTag({ path: bundle });

      for (const [imdb, kp] of [['8.6', '8.3'], ['8.6', null], [null, '8.3'], [null, null]] as const) {
        await page.evaluate(movie => {
          document.dispatchEvent(new CustomEvent('full', {
            detail: { type: 'complite', body: document.querySelector('.activity'), data: { movie } },
          }));
        }, { id: 110695, media_type: 'tv', imdb_rating: imdb, kp_rating: kp });
        const expected = [imdb && imdb + 'IMDb', kp && kp + 'KP'].filter(Boolean);
        if (!expected.length && theme === 'default') expected.push('8.0TMDB');
        expected.push('17+', 'Completed');
        const row = page.locator('.full-start-new__rate-line');
        // The first render runs from a real IntersectionObserver callback.
        await page.waitForFunction(labels => {
          const visible = [...document.querySelectorAll<HTMLElement>('.full-start-new__rate-line > *')]
            .filter(el => el.offsetWidth > 0).map(el => el.textContent?.trim());
          return JSON.stringify(visible) === JSON.stringify(labels);
        }, expected, { timeout: 2000 });
        assert.equal(await reactions.evaluate(el => el.isConnected && el.outerHTML), original);
        const visibleReactions = page.locator('.reaction:visible');
        assert.deepEqual(await visibleReactions.locator('.reaction__count').allTextContents(),
          theme === 'Cardify' ? ['154'] : ['154', '44']);
        const items = await row.locator(':scope > :visible').all();
        items.push(...await visibleReactions.all());
        const boxes = await Promise.all(items.map(item => item.boundingBox()));
        for (const [index, box] of boxes.entries()) {
          assert.ok(box && box.width > 0 && box.height > 0);
          assert.ok(box.x >= 0 && box.x + box.width <= 1280 && box.y >= 0 && box.y + box.height <= 720);
          for (const other of boxes.slice(0, index)) {
            assert.ok(other && (box.x >= other.x + other.width || other.x >= box.x + box.width ||
              box.y >= other.y + other.height || other.y >= box.y + box.height), 'Visible detail elements overlap');
          }
        }
      }
    } finally { await page.close(); }
  });
}

test('a visible recycled poster renders its current movie after its view is replaced', async () => {
  const page = await browser.newPage();
  try {
    await page.setContent(fixture);
    await page.evaluate(() => {
      const card = Object.assign(document.createElement('div'), { card_data: { id: 1, imdb_rating: 8.6 } });
      card.className = 'card';
      card.innerHTML = '<div class="card__view" style="height:100px"></div>';
      document.querySelector('.activity')!.append(card);
    });
    await page.addScriptTag({ path: bundle });
    const badge = page.locator('.card__view > .lampa-poster-ratings');
    await badge.filter({ hasText: 'IMDb 8.6' }).waitFor({ timeout: 1500 });
    await page.evaluate(() => {
      const card = document.querySelector('.card')!;
      Object.assign(card, { card_data: { id: 2, kp_rating: 7.9 } });
      const view = card.querySelector('.card__view')!;
      view.replaceWith(view.cloneNode(false));
    });
    await badge.filter({ hasText: 'KP 7.9' }).waitFor({ timeout: 1500 });
    assert.deepEqual(await badge.allTextContents(), ['KP 7.9']);
  } finally { await page.close(); }
});

test('the settings action reports a persistent cache reset failure', async () => {
  const page = await browser.newPage();
  try {
    await page.setContent(fixture);
    await page.evaluate(() => {
      Object.defineProperty(window, 'indexedDB', { value: undefined });
    });
    await page.addScriptTag({ path: bundle });
    await page.evaluate(() => document.dispatchEvent(new Event('clear-cache')));
    await page.getByText('Could not clear cached ratings.', { exact: true }).waitFor({ timeout: 1500 });
  } finally { await page.close(); }
});
