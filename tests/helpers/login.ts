import { expect, type Page } from '@playwright/test'

/**
 * Signs in through the admin form. The first submit can be dropped before React has hydrated, and
 * the redirect to the dashboard can be slow, so each attempt waits for the navigation instead of
 * clicking again straight away.
 */
export async function loginToAdmin(page: Page, credentials: { email: string; password: string }) {
  await page.goto('/admin/login')
  await page.waitForLoadState('networkidle')
  await page.fill('#field-email', credentials.email)
  await page.fill('#field-password', credentials.password)
  for (let attempt = 1; attempt <= 4; attempt += 1) {
    await Promise.all([
      page.waitForURL(/\/admin$/, { timeout: 20_000 }).catch(() => null),
      page.click('button[type="submit"]'),
    ])
    if (/\/admin$/.test(page.url())) return
  }
  await expect(page).toHaveURL(/\/admin$/, { timeout: 1000 })
}

/**
 * Submits the "Create first user" form and waits for the dashboard. Clicks again only if the page
 * has not moved after a long wait (a click before hydration is dropped), never while a submit is in
 * flight: a second submit would try to register a second "first" user.
 */
export async function createFirstUserThroughForm(
  page: Page,
  credentials: { email: string; password: string },
) {
  await page.goto('/admin')
  await expect(page).toHaveURL(/\/admin\/create-first-user/)
  await page.waitForLoadState('networkidle')
  await page.fill('#field-email', credentials.email)
  await page.fill('#field-password', credentials.password)
  await page.fill('#field-confirm-password', credentials.password)
  for (let attempt = 1; attempt <= 3; attempt += 1) {
    await Promise.all([
      page.waitForURL(/\/admin$/, { timeout: 30_000 }).catch(() => null),
      page.click('button[type="submit"]'),
    ])
    if (/\/admin$/.test(page.url())) return
  }
  await expect(page).toHaveURL(/\/admin$/, { timeout: 1000 })
}
