const { defineConfig } = require('@playwright/test');

module.exports = defineConfig({
  testDir: './e2e',
  timeout: 30_000,
  // Política de fluctuación (0.9.6, §8): retries solo en CI, para no bloquear el
  // pipeline por un flaky; 0 en local, para que el desarrollador vea la fluctuación.
  retries: process.env.CI ? 2 : 0,
  reporter: [ ['list'], ['html', { outputFolder: 'e2e/playwright-report', open: 'never' }] ],
  use: {
    baseURL: process.env.APP_URL || 'http://localhost:3000',
    headless: false,
    viewport: { width: 1280, height: 720 },
    actionTimeout: 10_000,
    navigationTimeout: 30_000,
    screenshot: 'only-on-failure',
    video: 'on',
    trace: 'retain-on-failure',
    acceptDownloads: true,
  },
  projects: [
    { name: 'chromium', use: { browserName: 'chromium' } },
    { name: 'firefox', use: { browserName: 'firefox' } },
    { name: 'webkit', use: { browserName: 'webkit' } },
  ],
});
