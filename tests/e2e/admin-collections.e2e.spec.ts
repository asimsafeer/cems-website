import { expect, test, type Page } from '@playwright/test'

import { createUser, deleteAllUsers } from '../helpers/db'

const user = { email: 'admin-collections@example.test', password: 'Correct-Horse-Battery-9' }

const COLLECTIONS = [
  'businesses',
  'projects',
  'case-studies',
  'documents',
  'clients',
  'people',
  'units',
  'milestones',
  'recognitions',
  'issuers',
  'districts',
  'locations',
  'sdgs',
  'faqs',
  'jobs',
  'rooms',
  'facilities',
  'differentiators',
  'experiences',
  'packages',
  'reviews',
  'kalam-places',
  'kalam-distances',
  'farms',
  'biosecurity-zones',
  'environment-items',
  'cycle-steps',
  'enquiries',
  'applications',
  'media',
  'users',
  'redirects',
]
const GLOBALS = [
  'site-settings',
  'navigation',
  'stats',
  'solar-estimator',
  'home',
  'about',
  'team-page',
  'contact-page',
  'projects-page',
  'careers-page',
  'privacy-page',
]

/** Kind-specific parts of the business form are collapsibles, shown only when their condition holds. */
const tab = (page: Page, name: string) =>
  page.locator('.collapsible-field__collapsible', { hasText: name })

async function login(page: Page) {
  await page.goto('/admin/login')
  await page.waitForLoadState('networkidle')
  await page.fill('#field-email', user.email)
  await page.fill('#field-password', user.password)
  await expect(async () => {
    await page.click('button[type="submit"]')
    await expect(page).toHaveURL(/\/admin$/, { timeout: 3000 })
  }).toPass({ timeout: 25_000 })
}

async function noHorizontalScroll(page: Page, url = page.url()) {
  const overflow = await page.evaluate(() => {
    const root = document.documentElement
    return { scroll: root.scrollWidth, client: root.clientWidth }
  })
  expect(
    overflow.scroll,
    `${url} scrolls horizontally (${overflow.scroll} > ${overflow.client})`,
  ).toBeLessThanOrEqual(overflow.client)
}

test.describe('Admin collections and globals', () => {
  test.beforeAll(async () => {
    await deleteAllUsers()
    await createUser(user)
  })
  test.afterAll(deleteAllUsers)

  for (const viewport of [
    { name: 'laptop', width: 1280, height: 800 },
    { name: 'tablet', width: 768, height: 1024 },
  ]) {
    test(`every list, create form and global opens cleanly on a ${viewport.name}`, async ({
      page,
    }) => {
      test.setTimeout(240_000)
      await page.setViewportSize({ width: viewport.width, height: viewport.height })
      const problems: string[] = []
      page.on('pageerror', (error) => problems.push(`pageerror: ${error.message}`))
      page.on('console', (message) => {
        if (message.type() === 'error') problems.push(`console error: ${message.text()}`)
      })

      await login(page)

      const urls = [
        ...COLLECTIONS.map((slug) => `/admin/collections/${slug}`),
        ...COLLECTIONS.filter(
          (slug) => !['enquiries', 'applications', 'districts'].includes(slug),
        ).map((slug) => `/admin/collections/${slug}/create`),
        ...GLOBALS.map((slug) => `/admin/globals/${slug}`),
      ]
      for (const url of urls) {
        await page.goto(url)
        await page.waitForLoadState('networkidle')
        await expect(
          page.locator('main, .template-default, .collection-list, .document-fields').first(),
        ).toBeVisible()
        await noHorizontalScroll(page, url)
      }
      expect(problems.filter((p) => !/favicon|404/.test(p))).toEqual([])
    })
  }

  test('the dashboard shows the Needs attention widget', async ({ page }) => {
    await login(page)
    await expect(page.getByRole('heading', { name: 'Needs attention' })).toBeVisible()
    // The template welcome block with its demo-content button is gone.
    await expect(page.getByText('Welcome to your dashboard')).toHaveCount(0)
  })

  test('the document form shows the redaction banner, and the business form only the fields for its kind', async ({
    page,
  }) => {
    await login(page)
    await page.goto('/admin/collections/documents/create')
    await page.waitForLoadState('networkidle')
    await expect(
      page.getByText(
        'Only upload redacted PDFs. No contract values, PO numbers or personal contact details.',
      ),
    ).toBeVisible()

    await page.goto('/admin/collections/businesses/create')
    await page.waitForLoadState('networkidle')
    await page.locator('.tabs-field__tab-button', { hasText: 'Page sections' }).click()
    // Before a business kind is picked, kind-specific sections are hidden.
    await expect(tab(page, 'Solar estimator')).toHaveCount(0)
    await expect(tab(page, 'O&M story and route')).toHaveCount(0)
    await page.locator('.tabs-field__tab-button', { hasText: 'Basics' }).click()
    await page.locator('#field-kind').click()
    await page.getByRole('option', { name: 'CEMS Energy' }).click()
    await page.locator('.tabs-field__tab-button', { hasText: 'Page sections' }).click()
    await expect(tab(page, 'Solar estimator')).toBeVisible()
    await expect(tab(page, 'O&M story and route')).toHaveCount(0)
    await expect(tab(page, 'Where we work')).toBeVisible()
  })
})
