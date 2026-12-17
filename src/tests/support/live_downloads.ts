import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { launchBrowser, closeBrowser } from './browser';

const tag = process.env.TAG;
assert.ok(tag && /^v\d+\.\d+\.\d+$/.test(tag));
const site = 'https://wh1testr1pe.github.io/lampa-poster-ratings/';
const stable = readFileSync(join(process.env.RUNNER_TEMP!, 'stable.js'));
const preview = readFileSync('poster-ratings.js');
const fixture = readFileSync('src/tests/integration/fixtures/detail_page.html', 'utf8');
const browser = await launchBrowser();
try {
  const page = await browser.newPage();
  const home = await page.goto(site, { timeout: 20000 });
  assert.ok(home && home.ok());
  assert.ok((await home.text()).includes(tag));
  for (const [url, expected] of [
    [site + 'poster-ratings.js', stable],
    [site + 'preview/poster-ratings.js', preview],
    ['https://cdn.jsdelivr.net/gh/Wh1teStr1pe/lampa-poster-ratings@' + tag + '/poster-ratings.js', stable],
  ] as const) {
    // Use Chromium's HTTPS stack so DNS resolution retains the TLS server name.
    const response = await page.goto(url, { timeout: 20000 });
    assert.ok(response, url);
    assert.equal(response.status(), 200, url);
    const bytes = await response.body();
    assert.ok(bytes.equals(expected), 'Unexpected bytes from ' + url);
    const probe = await browser.newPage();
    try {
      await probe.setContent(fixture);
      await probe.addScriptTag({ content: bytes.toString('utf8') });
      await probe.evaluate(() => {
        const card = Object.assign(document.createElement('div'), { className: 'card', card_data: { id: 1, imdb_rating: 8 } });
        card.innerHTML = '<div class="card__view" style="height:40px"></div>';
        document.querySelector('.activity')!.replaceChildren(card);
      });
      assert.equal(await probe.locator('.lampa-poster-ratings').textContent({ timeout: 2500 }), 'IMDb 8.0');
    } finally { await probe.close(); }
  }
} finally { await closeBrowser(browser); }
