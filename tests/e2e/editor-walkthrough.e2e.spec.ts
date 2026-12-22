import { expect, request, test, type Page } from '@playwright/test'

import {
  createBusinessFixture,
  createUser,
  deleteAllUsers,
  deleteWalkthroughData,
  restoreSeededPages,
} from '../helpers/db'
import { loginToAdmin } from '../helpers/login'

/**
 * The editor walkthrough (docs/editor-walkthrough.md) as an automated test: a person with the
 * `editor` role creates, edits, previews, publishes and unpublishes a project, a case study and a
 * business section using only the admin screens. Each step is checked from the point of view of an
 * anonymous visitor reading the public API, because that is what publishing is for.
 */
const SITE = process.env.NEXT_PUBLIC_SERVER_URL ?? 'http://localhost:3000'
const editor = { email: 'walkthrough-editor@example.test', password: 'Correct-Horse-Battery-9' }
const PROJECT = 'Walkthrough solar project'
const PROJECT_SLUG = 'walkthrough-solar-project'
const CASE = 'Walkthrough case study'
const BUSINESS = 'Walkthrough CEMS Energy'

const login = (page: Page) => loginToAdmin(page, editor)

/**
 * Clicks Publish and waits for the real save request. The admin also saves in the background
 * (autosave) and shows "Updated successfully" for that, so a toast is not proof of publishing.
 * Fails with the server's message if the publish was refused.
 */
async function publish(page: Page, collection: string) {
  const saved = page.waitForResponse(
    (response) =>
      response.url().includes(`/api/${collection}`) &&
      ['PATCH', 'POST'].includes(response.request().method()) &&
      !response.url().includes('autosave=true'),
  )
  await page
    .getByRole('button', { name: /^Publish/ })
    .first()
    .click()
  const response = await saved
  expect(response.ok(), `publish was refused: ${(await response.text()).slice(0, 400)}`).toBe(true)
}

async function unpublish(page: Page, collection: string) {
  // Unpublish is in the three-dots menu, next to Duplicate and Delete.
  await page.locator('.doc-controls__popup .popup-button').click()
  await page.getByText('Unpublish', { exact: true }).click()
  const saved = page.waitForResponse(
    (response) =>
      response.url().includes(`/api/${collection}`) &&
      ['PATCH', 'POST'].includes(response.request().method()) &&
      !response.url().includes('autosave=true'),
  )
  await page.getByRole('button', { name: 'Confirm' }).click()
  expect((await saved).ok()).toBe(true)
}

/** What an anonymous visitor reads: a fresh request context, so no editor session cookie. */
async function anonymous(path: string) {
  const context = await request.newContext({ baseURL: SITE })
  try {
    const response = await context.get(path)
    return {
      status: response.status(),
      body: (await response.json()) as { docs: Record<string, unknown>[] },
    }
  } finally {
    await context.dispose()
  }
}

const byTitle = (collection: string, title: string) =>
  `/api/${collection}?where[title][equals]=${encodeURIComponent(title)}`

test.describe('Editor walkthrough', () => {
  let energyId = 0

  test.beforeAll(async () => {
    await deleteAllUsers()
    await createUser(editor, ['editor'])
    await deleteWalkthroughData()
    energyId = await createBusinessFixture('energy', BUSINESS)
  })
  test.afterAll(async () => {
    await deleteWalkthroughData()
    restoreSeededPages()
    await deleteAllUsers()
  })

  test('create, preview, publish, edit and unpublish a project', async ({ page }) => {
    test.setTimeout(120_000)
    await login(page)

    // 1. Create: Projects > Create new. A title and at least one business are all it needs.
    await page.goto('/admin/collections/projects/create')
    await page.waitForLoadState('networkidle')
    await page.fill('#field-title', PROJECT)
    await page.locator('#field-businesses').click()
    await page.getByRole('option', { name: BUSINESS }).click()

    // 2. Nothing is public until it is published.
    expect((await anonymous(byTitle('projects', PROJECT))).body.docs).toHaveLength(0)

    // 3. Publish.
    await publish(page, 'projects')
    const published = await anonymous(byTitle('projects', PROJECT))
    expect(published.body.docs).toHaveLength(1)
    expect(published.body.docs[0]?.slug).toBe(PROJECT_SLUG)
    expect(published.body.docs[0]).not.toHaveProperty('internalNotes')

    // 4. Live preview: the frame loads the preview route, which turns on draft mode and redirects to
    //    the public page (built in a later phase, so that page does not exist yet).
    await page.getByRole('button', { name: 'Live Preview' }).click()
    const previewSrc = (await page.locator('iframe').first().getAttribute('src')) ?? ''
    expect(previewSrc).toContain(`path=%2Fprojects%2F${PROJECT_SLUG}`)
    // Cookie sign-in is accepted only from the site's own origin (csrf list), as a browser page would send.
    const redirect = await page.request.get(previewSrc, {
      maxRedirects: 0,
      headers: { Origin: new URL(page.url()).origin },
    })
    expect(redirect.status()).toBe(307)
    expect(redirect.headers().location).toContain(`/projects/${PROJECT_SLUG}`)
    expect(redirect.headers()['set-cookie']).toContain('__prerender_bypass')
    // The same link without an editor's session is refused.
    const stranger = await request.newContext({ baseURL: SITE })
    expect((await stranger.get(previewSrc, { maxRedirects: 0 })).status()).toBe(403)
    await stranger.dispose()
    await page.getByRole('button', { name: 'Live Preview' }).click()

    // 5. Edit a published project and publish the change.
    await page.fill('#field-place', 'Kalam, Swat')
    await publish(page, 'projects')
    const edited = await anonymous(byTitle('projects', PROJECT))
    expect(edited.body.docs[0]?.place).toBe('Kalam, Swat')

    // 6. Unpublish: it disappears for visitors and stays in the admin as a draft.
    await unpublish(page, 'projects')
    expect((await anonymous(byTitle('projects', PROJECT))).body.docs).toHaveLength(0)
  })

  test('the project form refuses a contract value and tells the editor why', async ({ page }) => {
    test.setTimeout(90_000)
    await login(page)
    await page.goto('/admin/collections/projects/create')
    await page.waitForLoadState('networkidle')
    await page.fill('#field-title', 'Walkthrough PKR 12 million bridge')
    await page.locator('#field-businesses').click()
    await page.getByRole('option', { name: BUSINESS }).click()
    await page
      .getByRole('button', { name: /^Publish/ })
      .first()
      .click()
    await expect(page.getByText(/money amount|contract value/i).first()).toBeVisible({
      timeout: 20_000,
    })
  })

  test('create, publish and unpublish a case study', async ({ page }) => {
    test.setTimeout(120_000)
    await login(page)
    await page.goto('/admin/collections/case-studies/create')
    await page.waitForLoadState('networkidle')
    await page.fill('#field-title', CASE)
    await page.fill('#field-tabLabel', 'Walkthrough')
    await page.locator('#field-business').click()
    await page.getByRole('option', { name: BUSINESS }).click()
    await page.locator('[data-lexical-editor="true"]').first().click()
    await page.keyboard.type('A short introduction written by an editor.')

    await publish(page, 'case-studies')
    expect((await anonymous(byTitle('case-studies', CASE))).body.docs).toHaveLength(1)

    await unpublish(page, 'case-studies')
    expect((await anonymous(byTitle('case-studies', CASE))).body.docs).toHaveLength(0)
  })

  test('edit a section of a business and publish it', async ({ page }) => {
    test.setTimeout(120_000)
    await login(page)
    await page.goto(`/admin/collections/businesses/${energyId}`)
    await page.waitForLoadState('networkidle')

    // Only the Energy-relevant sections are offered.
    await page.locator('.tabs-field__tab-button', { hasText: 'Page sections' }).click()
    await expect(
      page.locator('.collapsible-field__collapsible', { hasText: 'Solar estimator' }),
    ).toBeVisible()
    await expect(
      page.locator('.collapsible-field__collapsible', { hasText: 'O&M story and route' }),
    ).toHaveCount(0)
    await expect(page.locator('.collapsible-field__collapsible', { hasText: 'Hotel' })).toHaveCount(
      0,
    )

    // Edit the hero lead on the Hero tab and publish.
    await page.locator('.tabs-field__tab-button', { hasText: 'Hero' }).click()
    await page.fill(
      '#field-hero__lead',
      'Solar, energy efficiency and hydropower for people who need reliable power.',
    )
    await publish(page, 'businesses')

    const live = await anonymous('/api/businesses?where[kind][equals]=energy')
    const hero = live.body.docs[0]?.hero as { lead?: string } | undefined
    expect(hero?.lead).toContain('reliable power')
  })
})
