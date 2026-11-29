import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests/e2e',
  timeout: 45000,
  fullyParallel: false,
  workers: 1,
  reporter: [['list'], ['json', { outputFile: 'evidence/e2e-report.json' }]],
  use: {
    headless: true,
    baseURL: process.env.PWA_TEST_URL ?? 'http://127.0.0.1:4173',
    locale: 'en-CA',
  },
  projects: [{ name: 'chromium', use: { browserName: 'chromium', channel: 'msedge' } }],
  webServer: process.env.PWA_TEST_URL ? undefined : [
    {
      command: 'npm run preview:app',
      url: 'http://127.0.0.1:4173',
      reuseExistingServer: true,
      timeout: 60000,
    },
    {
      command: 'npm run preview:site',
      url: 'http://127.0.0.1:4174',
      reuseExistingServer: true,
      timeout: 60000,
    },
  ],
});
