import { defineConfig } from '@playwright/test';

const API_PORT = Number(process.env.E2E_API_PORT || 4101);
const WEB_PORT = Number(process.env.E2E_WEB_PORT || 3100);

export default defineConfig({
  testDir: 'tests/e2e',
  workers: 1,
  timeout: 60_000,
  use: {
    baseURL: `http://localhost:${WEB_PORT}`,
    // Use the system-installed Chrome (Playwright CDN is unreachable in this environment)
    channel: 'chrome',
    // Dates render in the browser locale; pin it so assertions like "22/07/1978" stay stable
    locale: 'en-GB',
  },
  webServer: [
    {
      command: 'npx tsx server/index.ts',
      url: `http://localhost:${API_PORT}/api/health`,
      // Specs reset data through a separate request context, so they share one database
      env: { DB_PATH: '.tmp/e2e.db', API_PORT: String(API_PORT), DEMO_SANDBOX: 'off' },
      reuseExistingServer: false,
      timeout: 30_000,
    },
    {
      command: `npx vite --port ${WEB_PORT} --host 127.0.0.1 --strictPort`,
      url: `http://localhost:${WEB_PORT}`,
      env: { API_PORT: String(API_PORT) },
      reuseExistingServer: false,
      timeout: 30_000,
    },
  ],
});
