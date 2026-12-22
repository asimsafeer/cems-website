import { expect, test } from '@playwright/test'

import { watchProblems } from '../helpers/problems'

const PDF = Buffer.from('%PDF-1.4\n1 0 obj\n<< >>\nendobj\ntrailer\n<< /Root 1 0 R >>\n%%EOF\n')
const pdf = (name = 'cv.pdf') => ({ name, mimeType: 'application/pdf', buffer: PDF })

for (const width of [320, 360, 768, 1280, 1920]) {
  test(`Careers at ${width}px: no errors, no overflow`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    const watched = watchProblems(page)
    await page.goto('/careers')
    await expect(page.getByRole('heading', { level: 1 })).toContainText('keep running')
    await page.waitForLoadState('load')
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    )
    expect(overflow).toBeLessThanOrEqual(0)
    expect(watched.problems).toEqual([])
  })
}

test.describe('Open positions', () => {
  test('lists only the jobs that are open and not past their closing date', async ({ page }) => {
    await page.goto('/careers')
    const jobs = page.locator('.job')
    await expect(jobs).toHaveCount(2)
    await expect(jobs.nth(0)).toBeVisible()
    const text = await page.locator('#roles').innerText()
    expect(text).toContain('Electrical Engineer')
    expect(text).toContain('Hotel Front Desk Associate')
    expect(text).not.toContain('Closed Engineer Role')
    expect(text).not.toContain('Paused Accountant Role')
  })

  test('each job has its own anchor, details and an apply link; the closing date is shown', async ({
    page,
  }) => {
    await page.goto('/careers')
    const job = page.locator('.job', { hasText: 'Hotel Front Desk Associate' })
    await expect(job).toHaveAttribute('id', /^job-\d+$/)
    await expect(job.locator('time')).toHaveAttribute('datetime', /^\d{4}-\d{2}-\d{2}/)
    await job.locator('summary').click()
    await expect(job.locator('.job__details')).toContainText('Hotel Front Desk Associate')
    await expect(job.getByRole('link', { name: /Apply for this role/ })).toHaveAttribute(
      'href',
      /\/careers\?job=\d+#apply$/,
    )
  })

  test('"Apply for this role" chooses the role in the form', async ({ page }) => {
    await page.goto('/careers')
    await page.waitForLoadState('load')
    await page
      .locator('.job', { hasText: 'Hotel Front Desk Associate' })
      .getByRole('link', { name: /Apply for this role/ })
      .click()
    await expect(page.getByLabel('Role')).toHaveValue(/^\d+$/)
    await expect(page.getByLabel('Role').locator('option:checked')).toHaveText(
      'Hotel Front Desk Associate',
    )
  })

  test('?job= in the address chooses the role too, and nonsense is ignored', async ({ page }) => {
    await page.goto('/careers')
    const id = await page
      .locator('.job', { hasText: 'Electrical Engineer' })
      .getAttribute('id')
      .then((v) => v?.replace('job-', ''))
    await page.goto(`/careers?job=${id}`)
    await expect(page.getByLabel('Role').locator('option:checked')).toHaveText(
      'Electrical Engineer',
    )
    await page.goto('/careers?job=<script>alert(1)</script>')
    await expect(page.getByLabel('Role').locator('option:checked')).toContainText(
      'General application',
    )
  })
})

test.describe('Application form', () => {
  test('every field shows its error and focus goes to the first', async ({ page }) => {
    await page.goto('/careers')
    await page.waitForLoadState('load')
    await page.getByRole('button', { name: 'Send application' }).click()
    for (const message of [
      'Please tell us your name',
      'Please enter a valid email address',
      'Please attach your CV',
      'Tick the box',
    ])
      await expect(page.locator('#apply')).toContainText(message)
    await expect(page.getByLabel(/Your name/)).toBeFocused()
    await expect(page.getByLabel(/Your name/)).toHaveAttribute('aria-invalid', 'true')
    await page.getByLabel(/Your name/).fill('Amina Khan')
    await expect(page.getByLabel(/Your name/)).not.toHaveAttribute('aria-invalid', 'true')
  })

  test('refuses a file that is not a PDF or is over 5 MB, in the browser', async ({ page }) => {
    await page.goto('/careers')
    await page.waitForLoadState('load')
    const input = page.getByLabel(/Your CV/)
    await input.setInputFiles({ name: 'cv.png', mimeType: 'image/png', buffer: Buffer.from('x') })
    await expect(page.locator('#apply .field__hint')).toContainText('must be a PDF')
    await input.setInputFiles({
      name: 'big.pdf',
      mimeType: 'application/pdf',
      buffer: Buffer.alloc(5 * 1024 * 1024 + 1, 1),
    })
    await expect(page.locator('#apply .field__hint')).toContainText('larger than 5 MB')
  })

  test('sends an application with a CV, shows a reference and clears for another', async ({
    page,
  }) => {
    await page.goto('/careers')
    await page.waitForLoadState('load')
    await page.getByLabel(/Your name/).fill('Amina Khan')
    await page.getByLabel(/^Email/).fill(`apply-${Date.now()}@careers-e2e.example`)
    await page.getByLabel(/Cover note/).fill('I would like to join the team.')
    await page.getByLabel(/Your CV/).setInputFiles(pdf())
    await expect(page.locator('#apply .field__hint')).toContainText('CV ready: cv.pdf')
    await page.getByLabel(/I agree that CEMS may store/).check()
    await page.getByRole('button', { name: 'Send application' }).click()
    const result = page.locator('.cform__sent')
    await expect(result).toContainText('Thank you, we have your application', { timeout: 20_000 })
    await expect(result).toContainText(/CEMS-JOB-[A-Z0-9]+/)
    await result.getByRole('button', { name: 'Send another application' }).click()
    await expect(page.getByLabel(/Your name/)).toHaveValue('')
  })

  test('the form links to the privacy notice', async ({ page }) => {
    await page.goto('/careers')
    await expect(
      page.locator('#apply').getByRole('link', { name: 'privacy notice' }),
    ).toHaveAttribute('href', '/privacy')
  })

  test('never asks the applicant to email or call instead', async ({ page }) => {
    await page.goto('/careers')
    const text = (await page.locator('#apply').innerText()).toLowerCase()
    expect(text).not.toMatch(/now email us|call us instead|email us your cv/)
  })
})

test.describe('Without JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  test('the page reads and the form posts with the CV in it', async ({ page }) => {
    await page.goto('/careers')
    await expect(page.locator('.job')).toHaveCount(2)
    // The form token must be a few seconds old before a send is believed to come from a person.
    await page.waitForTimeout(3500)
    await page.getByLabel(/Your name/).fill('Amina Khan')
    await page.getByLabel(/^Email/).fill(`nojs-${Date.now()}@careers-e2e.example`)
    await page.getByLabel(/Your CV/).setInputFiles(pdf())
    await page.getByLabel(/I agree that CEMS may store/).check()
    await page.getByRole('button', { name: 'Send application' }).click()
    await expect(page.locator('body')).toContainText(/CEMS-JOB-[A-Z0-9]+/, { timeout: 20_000 })
  })

  test('a PDF-named non-PDF is refused by the server', async ({ page }) => {
    await page.goto('/careers')
    await page.waitForTimeout(3500)
    await page.getByLabel(/Your name/).fill('Amina Khan')
    await page.getByLabel(/^Email/).fill(`nojs2-${Date.now()}@careers-e2e.example`)
    await page.getByLabel(/Your CV/).setInputFiles({
      name: 'cv.pdf',
      mimeType: 'application/pdf',
      buffer: Buffer.from('MZ\x90\x00 not a pdf'),
    })
    await page.getByLabel(/I agree that CEMS may store/).check()
    await page.getByRole('button', { name: 'Send application' }).click()
    await expect(page.locator('body')).toContainText(
      /Please attach your CV|check the highlighted/i,
      {
        timeout: 20_000,
      },
    )
    await expect(page.locator('body')).not.toContainText('CEMS-JOB-')
  })
})

test.describe('Upload endpoint', () => {
  test('refuses a request with no form token, a wrong type and a size over the limit', async ({
    request,
  }) => {
    const base = { size: 1000, type: 'application/pdf', formToken: '' }
    const noToken = await request.post('/careers/upload-url', { data: base })
    expect(noToken.status()).toBe(403)
    const wrongType = await request.post('/careers/upload-url', {
      data: { ...base, type: 'image/png' },
    })
    expect(wrongType.status()).toBe(400)
    const tooBig = await request.post('/careers/upload-url', {
      data: { ...base, size: 5 * 1024 * 1024 + 1 },
    })
    expect(tooBig.status()).toBe(400)
  })

  test('only an administrator may open a CV', async ({ request }) => {
    expect((await request.get('/applications/1/cv', { maxRedirects: 0 })).status()).toBe(403)
    expect((await request.get('/exports/applications')).status()).toBe(403)
  })
})
