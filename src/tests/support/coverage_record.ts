import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Page } from '@playwright/test';

let sequence = 0;
export function record(source: string, counters: unknown) {
  const dir = process.env.RATINGS_COUNTERS;
  if (dir && counters) writeFileSync(join(dir, source + '-' + process.pid + '-' + sequence++ + '.json'), JSON.stringify(counters));
}

export async function collectPage(page: Page) {
  if (!process.env.RATINGS_COUNTERS || page.isClosed()) return;
  const counters = await page.evaluate(() => {
    type Counters = Record<string, {hash: string; s: unknown; f: unknown; b: unknown}>;
    const data = (globalThis as typeof globalThis & { __coverage__?: Counters }).__coverage__;
    if (data) return Object.fromEntries(Object.entries(data).map(([name, {hash, s, f, b}]) => [name, {hash, s, f, b}]));
  });
  record('web', counters);
}
