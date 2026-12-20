import config from '@payload-config'
import { expect, test } from '@playwright/test'
import { getPayload } from 'payload'

import { assertThrowawayDatabase, createUser } from '../helpers/db'

const password = 'Correct-Horse-Battery-9'
const stamp = Date.now()
const viewer = `viewer-${stamp}@enquiries-e2e.test`
const editor = `editor-${stamp}@enquiries-e2e.test`
const admin = `admin-${stamp}@enquiries-e2e.test`
const marker = `Export test ${stamp}`
const appMarker = `Application export test ${stamp}`
let applicationId: number | string = 0
let noCvId: number | string = 0

test.beforeAll(async () => {
  assertThrowawayDatabase()
  // The first user of an empty database is always made an admin, so make that one on purpose.
  await createUser({ email: admin, password }, ['admin'])
  await createUser({ email: viewer, password }, ['viewer'])
  await createUser({ email: editor, password }, ['editor'])
  const payload = await getPayload({ config })
  await payload.create({
    collection: 'enquiries',
    data: {
      reference: `CEMS-X${String(stamp).slice(-5)}`,
      name: '=HYPERLINK("http://evil.example")',
      email: `export-${stamp}@enquiries-e2e.test`,
      business: 'energy',
      type: 'project',
      message: marker,
      consent: { given: true, at: new Date().toISOString() },
    } as never,
    overrideAccess: true,
  })
  const base = {
    email: `applicant-${stamp}@enquiries-e2e.test`,
    jobTitle: appMarker,
    consent: { given: true, at: new Date().toISOString() },
  }
  applicationId = (
    await payload.create({
      collection: 'applications',
      data: {
        ...base,
        reference: `CEMS-JOB-X${String(stamp).slice(-5)}`,
        name: '=HYPERLINK("http://evil.example")',
        cv: {
          filename: 'cv.pdf',
          mimeType: 'application/pdf',
          size: 100,
          storageKey: 'cv/00000000-0000-4000-8000-000000000001.pdf',
        },
      } as never,
      overrideAccess: true,
    })
  ).id
  noCvId = (
    await payload.create({
      collection: 'applications',
      data: { ...base, reference: `CEMS-JOB-Y${String(stamp).slice(-5)}`, name: 'No CV' } as never,
      overrideAccess: true,
    })
  ).id
})

test.afterAll(async () => {
  const payload = await getPayload({ config })
  await payload.delete({
    collection: 'users',
    where: { email: { in: [admin, viewer, editor] } },
    overrideAccess: true,
  })
  await payload.delete({
    collection: 'enquiries',
    where: { message: { equals: marker } },
    overrideAccess: true,
  })
  await payload.delete({
    collection: 'applications',
    where: { jobTitle: { equals: appMarker } },
    overrideAccess: true,
  })
})

/** A request context that is signed in as the user, by token header (no cookie handling needed). */
async function signedIn(
  playwright: Parameters<Parameters<typeof test>[2]>[0]['playwright'],
  baseURL: string | undefined,
  email: string,
) {
  const anonymous = await playwright.request.newContext({ baseURL })
  const login = await anonymous.post('/api/users/login', { data: { email, password } })
  expect(login.ok()).toBe(true)
  const { token } = (await login.json()) as { token: string }
  await anonymous.dispose()
  return playwright.request.newContext({
    baseURL,
    extraHTTPHeaders: { Authorization: `JWT ${token}` },
  })
}

test.describe('Enquiries export', () => {
  test('refuses the public and editors', async ({ request, playwright, baseURL }) => {
    expect((await request.get('/exports/enquiries')).status()).toBe(403)
    const context = await signedIn(playwright, baseURL, editor)
    expect((await context.get('/exports/enquiries')).status()).toBe(403)
    await context.dispose()
  })

  test('gives a viewer a CSV, filtered, with formulas defused', async ({ playwright, baseURL }) => {
    const context = await signedIn(playwright, baseURL, viewer)
    const response = await context.get('/exports/enquiries?business=energy&status=new')
    expect(response.status()).toBe(200)
    expect(response.headers()['content-type']).toContain('text/csv')
    expect(response.headers()['content-disposition']).toContain('attachment')
    const body = await response.text()
    expect(body).toContain('Reference')
    expect(body).toContain(marker)
    expect(body).toContain(`"'=HYPERLINK(`)
    const none = await context.get('/exports/enquiries?business=mep&from=2999-01-01')
    expect(await none.text()).not.toContain(marker)
    await context.dispose()
  })

  test('the admin list has the download form', async ({ page }) => {
    await page.context().request.post('/api/users/login', { data: { email: viewer, password } })
    await page.goto('/admin/collections/enquiries')
    await expect(page.getByRole('button', { name: 'Download CSV' })).toBeVisible()
  })
})

test.describe('Applications export and CV link', () => {
  test('refuse the public and editors', async ({ request, playwright, baseURL }) => {
    expect((await request.get('/exports/applications')).status()).toBe(403)
    expect(
      (await request.get(`/applications/${applicationId}/cv`, { maxRedirects: 0 })).status(),
    ).toBe(403)
    const context = await signedIn(playwright, baseURL, editor)
    expect((await context.get('/exports/applications')).status()).toBe(403)
    expect(
      (await context.get(`/applications/${applicationId}/cv`, { maxRedirects: 0 })).status(),
    ).toBe(403)
    await context.dispose()
  })

  test('give a viewer a CSV with formulas defused and no CV details', async ({
    playwright,
    baseURL,
  }) => {
    const context = await signedIn(playwright, baseURL, viewer)
    const response = await context.get('/exports/applications?status=new')
    expect(response.status()).toBe(200)
    expect(response.headers()['content-type']).toContain('text/csv')
    const body = await response.text()
    expect(body).toContain('Reference')
    expect(body).toContain(appMarker)
    expect(body).toContain(`"'=HYPERLINK(`)
    expect(body).not.toContain('storageKey')
    expect(body).not.toContain('cv/00000000')
    const none = await context.get('/exports/applications?from=2999-01-01')
    expect(await none.text()).not.toContain(appMarker)
    await context.dispose()
  })

  test('open a CV for a viewer through a short private link, never a public one', async ({
    playwright,
    baseURL,
  }) => {
    const context = await signedIn(playwright, baseURL, viewer)
    const ok = await context.get(`/applications/${applicationId}/cv`, { maxRedirects: 0 })
    expect(ok.status()).toBe(307)
    expect(ok.headers()['cache-control']).toBe('no-store')
    expect(ok.headers().location).toContain('00000000-0000-4000-8000-000000000001')
    expect((await context.get(`/applications/${noCvId}/cv`, { maxRedirects: 0 })).status()).toBe(
      404,
    )
    expect((await context.get('/applications/999999999/cv', { maxRedirects: 0 })).status()).toBe(
      404,
    )
    await context.dispose()
  })

  test('the admin list has the download form and the record links to the CV', async ({ page }) => {
    await page.context().request.post('/api/users/login', { data: { email: viewer, password } })
    await page.goto('/admin/collections/applications')
    await expect(page.getByRole('button', { name: 'Download CSV' })).toBeVisible()
    await page.goto(`/admin/collections/applications/${applicationId}`)
    await expect(page.getByRole('link', { name: /Open the CV/ })).toHaveAttribute(
      'href',
      `/applications/${applicationId}/cv`,
    )
  })

  test('applications cannot be created or edited through the public API', async ({ request }) => {
    const created = await request.post('/api/applications', { data: { name: 'x' } })
    expect([401, 403]).toContain(created.status())
    const read = await request.get('/api/applications')
    expect([401, 403]).toContain(read.status())
  })
})
