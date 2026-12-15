import { defineConfig, devices } from '@playwright/test'

import 'dotenv/config'

// Runs against the BUILT app: `pnpm build` first, then `pnpm test:e2e` (starts `pnpm start`).
const baseURL = process.env.NEXT_PUBLIC_SERVER_URL ?? 'http://localhost:3000'

export default defineConfig({
  testDir: './tests/e2e',
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  // Tests share one database (users table), so they run serially.
  workers: 1,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : [['list']],
  use: {
    baseURL,
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'], channel: 'chromium' },
    },
  ],
  webServer: {
    command: 'pnpm start',
    reuseExistingServer: !process.env.CI,
    url: baseURL,
    timeout: 120_000,
  },
})
