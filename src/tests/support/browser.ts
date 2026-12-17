import { collectPage } from './coverage_record';
import { chromium, type Browser } from '@playwright/test';

function withDeadline<T>(work: Promise<T>, ms: number): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const deadline = new Promise<never>((_resolve, reject) => {
    timer = setTimeout(() => reject(new Error('Chromium did not respond within ' + ms + ' ms')), ms);
  });
  return Promise.race([work, deadline]).finally(() => clearTimeout(timer));
}

// Chromium sometimes never finishes a cold start on a busy machine, and Playwright's own
// timeout does not always fire under Bun. Each attempt gets a deadline of its own, and a
// stuck attempt is closed if it ever finishes.
export async function launchBrowser(attempts = 3, deadlineMs = 8_000): Promise<Browser> {
  let lastError: unknown;
  for (let attempt = 1; attempt <= attempts; attempt++) {
    const override = process.env.RATINGS_BROWSER;
    const launching = chromium.launch(override ? { executablePath: override } : {});
    try {
      const browser = await withDeadline(launching, deadlineMs);
      if (process.env.RATINGS_COUNTERS) instrumentPages(browser);
      return browser;
    } catch (error) {
      lastError = error;
      void launching.then(browser => browser.close(), () => {});
    }
  }
  throw lastError;
}

export async function closeBrowser(browser: Browser | undefined) {
  if (browser) for (const context of browser.contexts()) for (const page of context.pages()) await collectPage(page);
  if (browser) await withDeadline(browser.close(), 8_000).catch(() => {});
}

// A navigation destroys the old page's counters. Flush before closing or reloading.
function instrumentPages(browser: Browser) {
  const create = browser.newPage.bind(browser);
  browser.newPage = async options => {
    const page = await create(options);
    const close = page.close.bind(page), reload = page.reload.bind(page);
    page.close = async options => { await collectPage(page); return close(options); };
    page.reload = async options => { await collectPage(page); return reload(options); };
    return page;
  };
}
