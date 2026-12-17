import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './visual',
  snapshotPathTemplate: '{testDir}/baseline/{platform}/{arg}{ext}',
  outputDir: './reports/visual/results',
  forbidOnly: true,
  workers: 1,
  reporter: [['line'], ['junit', { outputFile: 'reports/visual/tests.xml' }]],
  use: {
    viewport: { width: 720, height: 480 },
    launchOptions: { args: ['--font-render-hinting=none'] },
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  expect: { toHaveScreenshot: { animations: 'disabled', threshold: 0.15, maxDiffPixelRatio: 0.002 } },
});
