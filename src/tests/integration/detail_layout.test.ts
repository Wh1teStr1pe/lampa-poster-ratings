import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import type { Browser } from 'playwright-core';
import { closeBrowser, launchBrowser } from '../support/browser';

const fixture = readFileSync(new URL('./fixtures/detail_page.html', import.meta.url), 'utf8');
const bundle = fileURLToPath(new URL('../../../poster-ratings.js', import.meta.url));
let browser: Browser;

before(async () => { browser = await launchBrowser(); });
after(async () => { await closeBrowser(browser); });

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

      const titles = [
        { id: 1, imdb: '8.6', kp: '8.3', labels: ['IMDb 8.6', 'KP 8.3'] },
        { id: 2, imdb: '8.6', kp: null, labels: ['IMDb 8.6'] },
        { id: 3, imdb: null, kp: '8.3', labels: ['KP 8.3'] },
        { id: 4, imdb: null, kp: null, labels: [] },
        { id: 1, imdb: null, kp: null, labels: ['IMDb 8.6', 'KP 8.3'] },
      ];
      for (const { id, imdb, kp, labels } of titles) {
        await page.evaluate(movie => {
          document.dispatchEvent(new CustomEvent('full', {
            detail: { type: 'complite', body: document.querySelector('.activity'), data: { movie } },
          }));
        }, { id, media_type: 'tv', imdb_rating: imdb, kp_rating: kp });
        const expected = [...labels];
        if (!expected.length && theme === 'default') expected.push('8.0');
        expected.push('17+', 'Completed');
        const row = page.locator('.full-start-new__rate-line');
        // The first render runs from a real IntersectionObserver callback.
        await page.waitForFunction(labels => {
          const visible = [...document.querySelectorAll<HTMLElement>('.full-start-new__rate-line > *')]
            .filter(el => el.offsetWidth > 0).map(el => el.innerText.trim());
          return JSON.stringify(visible) === JSON.stringify(labels);
        }, expected, { timeout: 2000 });
        assert.equal(await reactions.evaluate(el => el.isConnected && el.outerHTML), original);
        for (const badge of await row.locator('[data-lpr-source]').all()) {
          assert.ok(await badge.evaluate(el => {
            const range = document.createRange();
            const text = document.createTreeWalker(el, NodeFilter.SHOW_TEXT).nextNode();
            if (!text) return false;
            range.selectNodeContents(text);
            const box = el.getBoundingClientRect();
            const lines = range.getClientRects();
            return lines.length === 1 && lines[0]!.left >= box.left - 1 && lines[0]!.right <= box.right + 1;
          }), 'Each source and score fits on one line inside its badge');
        }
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

test('a poster restores its badge when Lampa redraws the contents of the same view', async () => {
  const page = await browser.newPage();
  try {
    await page.setContent(fixture);
    await page.evaluate(() => {
      const card = Object.assign(document.createElement('div'), { card_data: { id: 42, imdb_rating: 8.2 } });
      card.className = 'card';
      card.innerHTML = '<div class="card__view" style="height:60px"><span class="card__vote">7</span></div>';
      document.querySelector('.activity')!.append(card);
    });
    await page.addScriptTag({ path: bundle });
    const badge = page.getByText('IMDb 8.2', { exact: true });
    await badge.waitFor({ timeout: 1500 });
    for (const emitUpdate of [true, false]) {
      await page.locator('.card__view').evaluate((view, emit) => {
        view.replaceChildren(view.querySelector('.card__vote')!.cloneNode(true));
        if (emit) view.closest('.card')!.dispatchEvent(new Event('update'));
      }, emitUpdate);
      await badge.waitFor({ timeout: 1500 });
      assert.equal(await badge.count(), 1);
      assert.equal(await page.locator('.card__vote').isVisible(), false);
    }
  } finally { await page.close(); }
});

test('malformed host events are ignored and valid later events still render', async () => {
  const page = await browser.newPage();
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  try {
    await page.setContent(fixture);
    await page.evaluate(() => { Object.assign(window, { appready: false }); });
    await page.addScriptTag({ path: bundle });
    await page.evaluate(() => {
      const emit = (name: string, detail: unknown) => document.dispatchEvent(new CustomEvent(name, { detail }));
      for (const value of [null, 7, {}, { type: 123 }]) emit('app', value);
      emit('app', { type: 'ready' });
      for (const value of [null, 'bad', {}, { type: 'complite', data: null },
        { type: 'complite', data: { movie: {} }, body: [42] }]) {
        emit('activity', value);
        emit('full', value);
      }
      const row = document.querySelector<HTMLTemplateElement>('#row')!;
      document.querySelector('.full-start-new__right')!.append(row.content.cloneNode(true));
      emit('activity', { type: 'start' });
      emit('full', { type: 'complite', data: { movie: { id: 42, imdb_rating: 8 } }, body: [document.querySelector('.activity')] });
    });
    await page.locator('[data-lpr-source="imdb"]').waitFor({ timeout: 1500 });
    assert.deepEqual(errors, []);
  } finally { await page.close(); }
});

test('ratings follow late certification metadata in the same detail row', async () => {
  const page = await browser.newPage();
  try {
    await page.setContent(fixture);
    await page.addScriptTag({ path: bundle });
    await page.evaluate(() => {
      const row = document.createElement('div');
      row.className = 'full-start-new__rate-line';
      row.style.minHeight = '2em';
      document.querySelector('.full-start-new__right')!.append(row);
      document.dispatchEvent(new CustomEvent('full', {
        detail: { type: 'complite', body: document.querySelector('.activity'), data: { movie: { imdb_rating: 8, kp_rating: 7 } } },
      }));
    });
    const row = page.locator('.full-start-new__rate-line');
    await row.locator('[data-lpr-source="imdb"]').waitFor({ timeout: 1500 });
    await row.evaluate(element => {
      const age = document.createElement('div');
      age.className = 'full-start__pg';
      age.textContent = '16+';
      element.prepend(age);
    });
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    assert.deepEqual(await row.locator(':scope > *').allTextContents(), ['IMDb 8.0', 'KP 7.0', '16+']);
  } finally { await page.close(); }
});
