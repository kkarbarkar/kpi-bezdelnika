import { defineConfig, devices } from '@playwright/test';

const rawExternalUrl = process.env.PLAYWRIGHT_BASE_URL?.trim();
const externalUrl = rawExternalUrl
  ? rawExternalUrl.endsWith('/')
    ? rawExternalUrl
    : `${rawExternalUrl}/`
  : undefined;

export default defineConfig({
  testDir: './e2e',
  timeout: 45_000,
  expect: {
    timeout: 10_000,
  },
  retries: process.env.CI ? 2 : 0,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: externalUrl || 'http://127.0.0.1:4173/',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
  webServer: externalUrl
    ? undefined
    : {
        command: 'npm run preview -- --host 127.0.0.1 --port 4173 --strictPort',
        url: 'http://127.0.0.1:4173/',
        reuseExistingServer: !process.env.CI,
        timeout: 30_000,
      },
});
