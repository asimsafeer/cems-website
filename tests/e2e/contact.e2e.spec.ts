import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

import { countEnquiriesFor, waitForEnquiry } from '../helpers/db'
import { watchProblems } from '../helpers/problems'

// Needs `pnpm seed:pages` (CI runs it), EMAIL_CAPTURE=1 and Cloudflare's Turnstile test keys.

const stamp = Date.now()
let counter = 0
/** A different visitor address per test, so the 5-per-10-minutes limit never crosses tests. */
const freshIp = () => `10.${(stamp >> 8) & 255}.${stamp & 255}.${(counter += 1)}`
const mail = (name: string) => `${name}-${stamp}-${counter}@contact-e2e.example`

test.describe('Contact: layout', () => {
  for (const width of [320, 360, 768, 1280, 1920]) {
    test(`no errors or overflow at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 })
      const watched = watchProblems(page)
      await page.goto('/contact')
      await page.waitForLoadState('load')
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      )
      expect(overflow).toBeLessThanOrEqual(0)
      expect(watched.problems).toEqual([])
    })
  }

  test('has no serious accessibility violations', async ({ page }) => {
    await page.goto('/contact')
    const results = await new AxeBuilder({ page }).analyze()
    expect(
      results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical'),
    ).toEqual([])
  })

  test('contact details come from settings, social links are exactly three', async ({ page }) => {
    await page.goto('/contact')
    await expect(page.locator('a[href^="tel:"]').first()).toBeVisible()
    await expect(page.locator('.office a[href^="mailto:"]')).toHaveCount(1)
    const hosts = await page
      .locator('#social a.scard')
      .evaluateAll((links) => links.map((a) => new URL((a as HTMLAnchorElement).href).hostname))
    expect(hosts).toHaveLength(3)
    expect(hosts.join(' ')).toMatch(/linkedin/)
    expect(hosts.join(' ')).toMatch(/facebook/)
    expect(hosts.join(' ')).toMatch(/instagram/)
    expect(await page.locator('a[href="#"]').count()).toBe(0)
  })

  test('FAQ answers open and carry real links', async ({ page }) => {
    await page.goto('/contact')
    const phone = page.locator('#faq details', { hasText: 'Florid Hotel Kalam' }).first()
    await phone.locator('summary').click()
    await expect(phone.locator('a[href^="tel:"]')).toBeVisible()
    await expect(phone.locator('a[href^="mailto:"]')).toBeVisible()
  })
})

async function fillContact(
  page: Page,
  values: { email: string; message?: string; business?: string; name?: string },
) {
  if (values.business) await page.getByLabel(values.business, { exact: true }).check()
  await page.getByLabel(/Your name/).fill(values.name ?? 'Amina Khan')
  await page.getByLabel(/^Email/).fill(values.email)
  await page
    .getByLabel(/Your message/)
    .fill(values.message ?? `Please call me about solar ${stamp}`)
  await page.getByLabel(/I agree/).check()
}

test.describe('Contact: sending', () => {
  test.beforeEach(async ({ context }) => {
    await context.setExtraHTTPHeaders({ 'x-forwarded-for': freshIp() })
  })

  const BUSINESSES: [string, string][] = [
    ['CEMS Energy', 'energy'],
    ['CEMS MEP', 'mep'],
    ['CEMS O&M', 'om'],
    ['CEMS Poultry', 'poultry'],
    ['Florid Hotel Kalam', 'hospitality'],
    ['Not sure', 'unsure'],
  ]
  for (const [label, value] of BUSINESSES) {
    test(`a valid message about ${label} is stored and both emails are recorded`, async ({
      page,
    }) => {
      const email = mail(value)
      await page.goto('/contact')
      await fillContact(page, { email, business: label })
      await page.getByRole('button', { name: 'Send enquiry' }).click()
      const sent = page.getByRole('status').filter({ hasText: 'we have your message' })
      await expect(sent).toBeVisible({ timeout: 30_000 })
      const reference = (await sent.locator('strong').innerText()).trim()
      expect(reference).toMatch(/^CEMS-/)
      // The success message never sends the visitor elsewhere.
      await expect(sent).not.toContainText(/email us|call us/i)

      const doc = await waitForEnquiry(reference, { delivered: true })
      expect(doc?.business).toBe(value)
      expect(doc?.email).toBe(email)
      expect(doc?.consent?.given).toBe(true)
      expect(doc?.source?.ipHash).toMatch(/^[0-9a-f]{64}$/)
      expect(doc?.notification?.status).toBe('sent')
      expect(doc?.autoReply?.status).toBe('sent')
      expect(doc?.notification?.to).toBeTruthy()
    })
  }

  test('choosing Florid switches the type to a hotel booking and back', async ({ page }) => {
    await page.goto('/contact')
    await page.getByLabel('Florid Hotel Kalam', { exact: true }).check()
    await expect(page.getByLabel('Hotel booking')).toBeChecked()
    await page.getByLabel('CEMS Energy', { exact: true }).check()
    await expect(page.getByLabel('New project')).toBeChecked()
  })

  test('the business pills are a radio group moved with the arrow keys', async ({ page }) => {
    await page.goto('/contact')
    await page.getByLabel('Not sure', { exact: true }).focus()
    await page.keyboard.press('ArrowLeft')
    await expect(page.getByLabel('CEMS Poultry', { exact: true })).toBeChecked()
  })

  test('shows the guidance for the chosen business and for careers', async ({ page }) => {
    await page.goto('/contact')
    await page.getByLabel('CEMS Energy', { exact: true }).check()
    await expect(page.locator('.cform__hint')).toContainText('kWh')
    await page.getByLabel('Careers', { exact: true }).check()
    await expect(page.locator('.cform__hint')).toContainText('CV')
  })

  test('each validation error is shown, tied to its field, focuses the first and clears on fix', async ({
    page,
  }) => {
    await page.goto('/contact')
    await page.getByRole('button', { name: 'Send enquiry' }).click()
    const name = page.getByLabel(/Your name/)
    await expect(name).toBeFocused()
    for (const label of [/Your name/, /^Email/, /Your message/, /I agree/]) {
      const field = page.getByLabel(label)
      await expect(field).toHaveAttribute('aria-invalid', 'true')
      const described = await field.getAttribute('aria-describedby')
      await expect(page.locator(`[id="${described}"]`)).not.toBeEmpty()
    }
    await name.fill('Amina Khan')
    await expect(name).not.toHaveAttribute('aria-invalid', 'true')
    await page.getByLabel(/^Email/).fill('not-an-email')
    await page.getByRole('button', { name: 'Send enquiry' }).click()
    await expect(page.getByLabel(/^Email/)).toBeFocused()
    await expect(page.getByText('Please enter a valid email address.')).toBeVisible()
  })

  test('a bot that fills the hidden field sees a success and nothing is stored', async ({
    page,
  }) => {
    const email = mail('bot')
    await page.goto('/contact')
    await fillContact(page, { email })
    await page.locator('input[name="website"]').fill('http://spam.example', { force: true })
    await page.getByRole('button', { name: 'Send enquiry' }).click()
    await expect(page.getByRole('status').filter({ hasText: 'we have your message' })).toBeVisible({
      timeout: 30_000,
    })
    expect(await countEnquiriesFor(email)).toBe(0)
  })

  test('a double click stores one enquiry', async ({ page }) => {
    const email = mail('double')
    await page.goto('/contact')
    await fillContact(page, { email })
    const send = page.getByRole('button', { name: 'Send enquiry' })
    await send.dblclick()
    await expect(page.getByRole('status').filter({ hasText: 'we have your message' })).toBeVisible({
      timeout: 30_000,
    })
    expect(await countEnquiriesFor(email)).toBe(1)
  })

  test('the 6th send from one address in 10 minutes gets a friendly refusal', async ({
    page,
    context,
  }) => {
    await context.setExtraHTTPHeaders({ 'x-forwarded-for': freshIp() })
    for (let i = 1; i <= 6; i += 1) {
      await page.goto('/contact')
      await fillContact(page, {
        email: mail(`rate${i}`),
        message: `Rate limit message number ${i} ${stamp}`,
      })
      await page.getByRole('button', { name: 'Send enquiry' }).click()
      if (i < 6) {
        await expect(
          page.getByRole('status').filter({ hasText: 'we have your message' }),
        ).toBeVisible({ timeout: 30_000 })
      }
    }
    await expect(page.getByRole('alert').filter({ hasText: /Too many messages/ })).toBeVisible({
      timeout: 30_000,
    })
  })

  test('if Resend is down the visitor still gets a reference and the enquiry is kept as failed', async ({
    page,
  }) => {
    await page.goto('/contact')
    await fillContact(page, { email: `down-${stamp}-${counter}@fail.invalid` })
    await page.getByRole('button', { name: 'Send enquiry' }).click()
    const sent = page.getByRole('status').filter({ hasText: 'we have your message' })
    await expect(sent).toBeVisible({ timeout: 30_000 })
    const reference = (await sent.locator('strong').innerText()).trim()
    const doc = await waitForEnquiry(reference, { delivered: true })
    expect(doc?.notification?.status).toBe('failed')
    expect(doc?.notification?.error).toBeTruthy()
    expect(doc?.status).toBe('new')
  })

  test('sending before Turnstile has answered waits for it, then sends', async ({ page }) => {
    // Hold the Turnstile script back so the visitor clicks before any token exists.
    await page.route('**/turnstile/v0/api.js*', async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 4_000))
      await route.continue()
    })
    const email = mail('early')
    await page.goto('/contact')
    await fillContact(page, { email })
    await page.getByRole('button', { name: 'Send enquiry' }).click()
    await expect(page.getByRole('button', { name: 'Sending…' })).toBeDisabled()
    await expect(page.getByRole('status').filter({ hasText: 'we have your message' })).toBeVisible({
      timeout: 30_000,
    })
    expect(await countEnquiriesFor(email)).toBe(1)
  })

  test('"Send another" gives an empty message box', async ({ page }) => {
    await page.goto('/contact')
    await fillContact(page, { email: mail('another') })
    await page.getByRole('button', { name: 'Send enquiry' }).click()
    await expect(page.getByRole('status').filter({ hasText: 'we have your message' })).toBeVisible({
      timeout: 30_000,
    })
    await page.getByRole('button', { name: 'Send another message' }).click()
    await expect(page.getByLabel(/Your message/)).toHaveValue('')
  })
})

test.describe('Contact: prefill', () => {
  test('presets business, type and message from the address', async ({ page }) => {
    await page.goto('/contact?business=mep&type=supply&message=Hello%20there')
    await expect(page.getByLabel('CEMS MEP', { exact: true })).toBeChecked()
    await expect(page.getByLabel('Supply or purchase')).toBeChecked()
    await expect(page.getByLabel(/Your message/)).toHaveValue('Hello there')
  })

  test('cannot inject markup and ignores values off the lists', async ({ page }) => {
    const watched = watchProblems(page)
    await page.goto(
      '/contact?business=%3Cscript%3E&type=bad&message=%3Cimg%20src%3Dx%20onerror%3Dwindow.__pwned%3D1%3E',
    )
    await expect(page.getByLabel('Not sure', { exact: true })).toBeChecked()
    await expect(page.getByLabel(/Your message/)).toHaveValue(
      '<img src=x onerror=window.__pwned=1>',
    )
    expect(await page.evaluate(() => (window as unknown as { __pwned?: number }).__pwned)).toBe(
      undefined,
    )
    expect(await page.locator('.cform img').count()).toBe(0)
    expect(watched.problems).toEqual([])
  })
})

test.describe('Contact: without scripts', () => {
  test.use({ javaScriptEnabled: false })

  test('the form still posts and the server answers with the reference', async ({
    page,
    context,
  }) => {
    await context.setExtraHTTPHeaders({ 'x-forwarded-for': freshIp() })
    const email = mail('nojs')
    await page.goto('/contact')
    await page.getByLabel(/Your name/).fill('Amina Khan')
    await page.getByLabel(/^Email/).fill(email)
    await page.getByLabel(/Your message/).fill(`Sent without scripts ${stamp}`)
    await page.getByLabel(/I agree/).check()
    // The signed form token must be a few seconds old.
    await page.waitForTimeout(3_500)
    await page.getByRole('button', { name: 'Send enquiry' }).click()
    await expect(page.getByText('we have your message')).toBeVisible({ timeout: 30_000 })
    expect(await countEnquiriesFor(email)).toBe(1)
  })

  test('a post sent too fast after the page loaded is refused', async ({ page, context }) => {
    await context.setExtraHTTPHeaders({ 'x-forwarded-for': freshIp() })
    const email = mail('nojs-fast')
    await page.goto('/contact')
    await page.getByLabel(/Your name/).fill('Amina Khan')
    await page.getByLabel(/^Email/).fill(email)
    await page.getByLabel(/Your message/).fill(`Too fast ${stamp}`)
    await page.getByLabel(/I agree/).check()
    await page.getByRole('button', { name: 'Send enquiry' }).click()
    await expect(page.getByText('could not confirm', { exact: false })).toBeVisible({
      timeout: 30_000,
    })
    expect(await countEnquiriesFor(email)).toBe(0)
  })
})
