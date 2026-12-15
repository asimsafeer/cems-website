import { expect, test } from '@playwright/test'

import { deleteAllUsers } from '../helpers/db'

const user = { email: 'first-user@example.test', password: 'Correct-Horse-Battery-9' }

test.describe('Admin', () => {
  test.beforeAll(deleteAllUsers)
  test.afterAll(deleteAllUsers)

  test('first-user creation works and lands on the dashboard', async ({ page }) => {
    await page.goto('/admin')
    await expect(page).toHaveURL(/\/admin\/create-first-user/)
    // The admin UI is heavy: wait until it has finished loading before interacting.
    await page.waitForLoadState('networkidle')

    await page.fill('#field-email', user.email)
    await page.fill('#field-password', user.password)
    await page.fill('#field-confirm-password', user.password)
    // A click before React has hydrated is dropped, so retry until the form actually submits.
    await expect(async () => {
      await page.click('button[type="submit"]')
      await expect(page).toHaveURL(/\/admin$/, { timeout: 3000 })
    }).toPass({ timeout: 25_000 })

    await expect(page).toHaveURL(/\/admin$/)
    await expect(page.locator('span[title="Dashboard"]').first()).toBeVisible()
  })

  test('the created user can list collections', async ({ page }) => {
    await page.goto('/admin/login')
    await page.waitForLoadState('networkidle')
    await page.fill('#field-email', user.email)
    await page.fill('#field-password', user.password)
    await expect(async () => {
      await page.click('button[type="submit"]')
      await expect(page).toHaveURL(/\/admin$/, { timeout: 3000 })
    }).toPass({ timeout: 25_000 })

    await page.goto('/admin/collections/users')
    await expect(page.locator('h1', { hasText: 'Users' }).first()).toBeVisible()
  })
})
