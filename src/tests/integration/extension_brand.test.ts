import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { launchBrowser, closeBrowser } from '../support/browser';

const stable = 'https://wh1testr1pe.github.io/ratemify/ratemify.js';
const preview = 'https://wh1testr1pe.github.io/ratemify/preview/ratemify.js';
const fixture = readFileSync('src/tests/integration/fixtures/detail_page.html', 'utf8');

test('the offline bundle renders the same monochrome R in settings and installed extensions', async () => {
  const browser = await launchBrowser();
  try {
    const page = await browser.newPage();
    await page.setContent(fixture);
    await page.evaluate(url => {
      window.Lampa!.SettingsApi.addComponent = ({ icon }) => {
        document.querySelector('#menu')!.innerHTML = icon;
      };
      document.body.insertAdjacentHTML('beforeend', '<div id="menu"></div><div class="extensions__item">' +
        '<div class="extensions__item-name">My scores</div><div class="extensions__item-descr"></div>' +
        '<div class="extensions__item-code">200</div></div>');
      document.querySelector('.extensions__item-descr')!.textContent = url;
    }, stable);
    await page.addScriptTag({ path: 'ratemify.js' });
    const name = page.locator('.extensions__item-name');
    assert.equal(await name.locator('svg').count(), 1);
    assert.equal(await name.textContent(), 'My scores');
    const expected = readFileSync('assets/brand/mark.svg', 'utf8').match(/ d="([^"]+)"/)![1]!;
    for (const selector of ['#menu', '.extensions__item-name']) {
      const icon = page.locator(selector + ' svg');
      assert.equal(await icon.locator('path').getAttribute('d'), expected);
      assert.equal(await icon.getAttribute('aria-hidden'), 'true');
      for (const color of ['rgb(255, 255, 255)', 'rgb(0, 0, 0)']) {
        await page.locator(selector).evaluate((el, value) => { (el as HTMLElement).style.color = value; }, color);
        assert.equal(await icon.locator('path').evaluate(el => getComputedStyle(el).fill), color);
      }
    }
    await page.locator('.extensions__item-descr').evaluate((el, url) => { el.textContent = url; }, stable + '.other');
    assert.equal(await name.locator('svg').count(), 0);
    assert.equal(await name.textContent(), 'My scores');
    assert.equal(await page.locator('.extensions__item-code').textContent(), '200');
  } finally { await closeBrowser(browser); }
});

test('lazy, renamed and recycled entries get one icon only for the two exact installation URLs', async () => {
  const browser = await launchBrowser();
  try {
    const page = await browser.newPage();
    await page.setContent(fixture);
    await page.addScriptTag({ path: 'ratemify.js' });
    await page.evaluate(() => {
      document.body.insertAdjacentHTML('beforeend', '<div class="extensions__item">' +
        '<div class="extensions__item-name">Ratemify</div><div class="extensions__item-descr"></div></div>' +
        '<div class="extensions__item-name">Other</div><div class="extensions__item-descr"></div>');
    });
    const outside = page.locator('body > .extensions__item-descr');
    await outside.evaluate((el, url) => { el.textContent = url; }, stable);
    assert.equal(await page.locator('body > .extensions__item-name svg').count(), 0);
    const row = page.locator('.extensions__item');
    const label = row.locator('.extensions__item-name');
    const icon = label.locator('svg');
    const update = (url: string) => row.locator('.extensions__item-descr').evaluate((el, value) => { el.textContent = value; }, url);
    await update(stable + '?other');
    assert.equal(await icon.count(), 0);
    await update(preview);
    assert.equal(await icon.count(), 1);
    await label.evaluate(el => { el.textContent = 'Ratemify Preview'; });
    await update(preview);
    assert.equal(await icon.count(), 1);
    assert.equal(await label.textContent(), 'Ratemify Preview');
    assert.ok((await icon.boundingBox())!.width > 0);
    await update('https://example.org/ratemify.js');
    assert.equal(await icon.count(), 0);
    await page.evaluate(url => {
      document.body.innerHTML = '<div class="extensions__item"><div class="extensions__item-descr">' + url + '</div></div>';
    }, stable);
    await row.evaluate(el => el.insertAdjacentHTML('afterbegin', '<div class="extensions__item-name">Test</div>'));
    assert.equal(await icon.count(), 1);
    await row.locator('.extensions__item-descr').evaluate(el => el.remove());
    assert.equal(await icon.count(), 0);
    await row.evaluate((el, url) => {
      el.insertAdjacentHTML('beforeend', '<div class="extensions__item-descr">' + url + '</div>');
    }, stable);
    assert.equal(await icon.count(), 1);
  } finally { await closeBrowser(browser); }
});

test('the R stays visible against both backgrounds when Lampa Glass inverts focused icons', async () => {
  const browser = await launchBrowser();
  try {
    const page = await browser.newPage();
    await page.setContent(fixture);
    await page.evaluate(() => {
      document.body.classList.add('glass--style');
      document.body.insertAdjacentHTML('beforeend', '<div id="ours" class="settings-folder"><div class="settings-folder__icon"></div></div>' +
        '<div id="other" class="settings-folder focus"><div class="settings-folder__icon"></div></div>');
      window.Lampa!.SettingsApi.addComponent = ({ component, icon }) => {
        const row = document.querySelector<HTMLElement>('#ours')!;
        row.dataset.component = component;
        row.querySelector('.settings-folder__icon')!.innerHTML = icon;
      };
    });
    await page.addScriptTag({ path: 'ratemify.js' });
    await page.addStyleTag({ content: `
      .settings-folder { color: white; background: black }
      .settings-folder.focus { color: black; background: white }
      .settings-folder__icon, .settings-folder__icon svg { display: block; width: 30px; height: 30px }
      body.glass--style .settings-folder.focus .settings-folder__icon { filter: invert(1) }
    ` });
    const row = page.locator('#ours');
    for (const focused of [false, true, false]) {
      await row.evaluate((el, active) => el.classList.toggle('focus', active), focused);
      // The path fill alone misses a filter applied to its parent. Inspect the composited pixels.
      const pixels = await row.locator('.settings-folder__icon').screenshot();
      const ink = await page.evaluate(async ({ png, dark }) => {
        const image = new Image();
        image.src = 'data:image/png;base64,' + png;
        await image.decode();
        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d')!;
        context.drawImage(image, 0, 0);
        const data = context.getImageData(0, 0, 30, 30).data;
        return data.filter((value, i) => i % 4 === 0 && (dark ? value < 32 : value > 223)).length;
      }, { png: pixels.toString('base64'), dark: focused });
      assert.ok(ink > 140, 'Missing R on the ' + (focused ? 'focused' : 'idle') + ' row: ' + ink + ' pixels');
    }
    const other = page.locator('#other .settings-folder__icon');
    assert.equal(await other.evaluate(el => getComputedStyle(el).filter), 'invert(1)');
  } finally { await closeBrowser(browser); }
});
