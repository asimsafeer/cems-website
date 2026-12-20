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
