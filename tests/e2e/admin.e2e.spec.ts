import { expect, test } from '@playwright/test'

import { deleteAllUsers } from '../helpers/db'
import { createFirstUserThroughForm, loginToAdmin } from '../helpers/login'

const user = { email: 'first-user@example.test', password: 'Correct-Horse-Battery-9' }

test.describe('Admin', () => {
  test.beforeAll(deleteAllUsers)
  test.afterAll(deleteAllUsers)

  test('first-user creation works and lands on the dashboard', async ({ page }) => {
    test.setTimeout(120_000)
    await createFirstUserThroughForm(page, user)

    await expect(page).toHaveURL(/\/admin$/)
    await expect(page.locator('span[title="Dashboard"]').first()).toBeVisible()
  })

  test('the first user is an admin and can list collections', async ({ page }) => {
    test.setTimeout(120_000)
    await loginToAdmin(page, user)

    // The first user is forced to admin whatever the form sent (Phase 2).
    // Cookie sign-in is accepted only from the site's own origin (csrf list in payload.config.ts), so say where the request comes from, as a browser page would.
    const me = await page.request.get('/api/users/me', {
      headers: { Origin: new URL(page.url()).origin },
    })
    const body = (await me.json()) as { user?: { roles?: string[] } }
    expect(body.user?.roles).toEqual(['admin'])

    await page.goto('/admin/collections/users')
    await expect(page.locator('h1', { hasText: 'Users' }).first()).toBeVisible()
  })
})
