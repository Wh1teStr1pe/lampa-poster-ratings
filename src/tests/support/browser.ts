import { chromium, type Browser } from 'playwright-core';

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
    const launching = chromium.launch();
    try {
      return await withDeadline(launching, deadlineMs);
    } catch (error) {
      lastError = error;
      void launching.then(browser => browser.close(), () => {});
    }
  }
  throw lastError;
}

export async function closeBrowser(browser: Browser | undefined) {
  if (browser) await withDeadline(browser.close(), 8_000).catch(() => {});
}
