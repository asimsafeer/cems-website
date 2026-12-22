import { defineConfig, devices } from '@playwright/test'

import 'dotenv/config'

// Runs against the BUILT app: `pnpm build` first, then `pnpm test:e2e` (starts `pnpm start`).
const baseURL = process.env.NEXT_PUBLIC_SERVER_URL ?? 'http://localhost:3000'

const port = new URL(baseURL).port || '3000'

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
    // Cross-browser matrix (plan Phase 10): `E2E_MATRIX=1 pnpm test:e2e` after
    // `pnpm exec playwright install firefox webkit`. Real iOS and Android devices are checked by
    // hand or on BrowserStack (docs/launch-checklist.md). Off by default so CI stays fast.
    ...(process.env.E2E_MATRIX
      ? [
          { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
          { name: 'webkit', use: { ...devices['Desktop Safari'] } },
          { name: 'edge', use: { ...devices['Desktop Edge'], channel: 'msedge' } },
          { name: 'mobile-chrome', use: { ...devices['Pixel 7'] } },
          { name: 'mobile-safari', use: { ...devices['iPhone 14'] } },
          {
            name: 'chromium-reduced-motion',
            use: {
              ...devices['Desktop Chrome'],
              channel: 'chromium',
              reducedMotion: 'reduce' as const,
            },
          },
        ]
      : []),
  ],
  webServer: {
    command: `pnpm start -p ${port}`,
    reuseExistingServer: !process.env.CI,
    url: baseURL,
    timeout: 120_000,
  },
})
