/* eslint-disable @typescript-eslint/no-non-null-assertion -- tests assert on values they just read */
import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

import { waitForEnquiry } from '../helpers/db'
import { watchProblems } from '../helpers/problems'

// Needs the content from `pnpm seed:pages` (CI runs it). The seed has 5 rooms with 5, 3, 12, 1 and 2
// photos, experiences with 1, 3 and 6 images, eight distances (two with equal km), four reviews
// with consent and one without.

const URL = '/businesses/hospitality'

async function open(page: Page) {
  await page.goto(URL)
  await page.waitForLoadState('load')
}

test.describe('Hospitality: no errors, no overflow', () => {
  for (const width of [320, 360, 768, 1280, 1920]) {
    test(`at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 })
      const watched = watchProblems(page)
      await open(page)
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      )
      expect(overflow).toBeLessThanOrEqual(0)
      expect(watched.problems).toEqual([])
    })
  }

  test('the sub-nav lists only sections that exist', async ({ page }) => {
    await open(page)
    const hrefs = await page
      .getByRole('navigation', { name: 'On this page' })
      .getByRole('link')
      .evaluateAll((els) => els.map((e) => e.getAttribute('href') ?? ''))
    expect(hrefs.length).toBeGreaterThan(8)
    for (const href of hrefs) {
      await expect(page.locator(`[id="${href.slice(1)}"]`), href).toHaveCount(1)
    }
  })

  test('the hero image is the only one loaded eagerly above its section', async ({ page }) => {
    await open(page)
    const eager = await page.evaluate(
      () => [...document.images].filter((i) => i.loading === 'eager' && i.src).length,
    )
    expect(eager).toBeLessThanOrEqual(2) // the hero and, at most, the logo mark
  })
})

test.describe('Find your stay', () => {
  test('traveller chips mark rooms, keep them selectable and move the selection', async ({
    page,
  }) => {
    await open(page)
    const tabs = page.getByRole('tablist', { name: 'Room types' }).getByRole('tab')
    await expect(tabs).toHaveCount(5)
    await expect(tabs.first()).toHaveAttribute('aria-selected', 'true')
    await expect(page.locator('.rtab .match')).toHaveCount(0)

    await page.getByRole('button', { name: 'A family or group' }).click()
    await expect(page.getByRole('button', { name: 'A family or group' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    // Only the family hut is "A good fit"; the rest are marked "Not the best fit" but are not disabled.
    await expect(page.locator('.rtab .match', { hasText: 'A good fit' })).toHaveCount(1)
    await expect(page.locator('.rtab .match', { hasText: 'Not the best fit' })).toHaveCount(4)
    await expect(tabs.nth(3)).toHaveAttribute('aria-selected', 'true')
    for (let i = 0; i < 5; i++) await expect(tabs.nth(i)).toBeEnabled()
    await tabs.nth(0).click() // a dimmed room can still be chosen
    await expect(tabs.nth(0)).toHaveAttribute('aria-selected', 'true')

    await page.getByRole('button', { name: 'Show all' }).first().click()
    await expect(page.locator('.rtab .match')).toHaveCount(0)
  })

  test('the status line reports the match and the panel is not a live region', async ({ page }) => {
    await open(page)
    await page.getByRole('button', { name: 'On business' }).click()
    await expect(page.locator('#stay [role="status"]').first()).toContainText('2 of 5')
    const live = await page.locator('#stay .rpanel').getAttribute('aria-live')
    expect(live).toBeNull()
  })

  test('room tabs: roving tabindex, arrows, Home and End, aria-controls', async ({ page }) => {
    await open(page)
    const tabs = page.getByRole('tablist', { name: 'Room types' }).getByRole('tab')
    await expect(tabs.first()).toHaveAttribute('tabindex', '0')
    await expect(tabs.nth(1)).toHaveAttribute('tabindex', '-1')
    const panelId = await tabs.first().getAttribute('aria-controls')
    const panel = page.locator(`[id="${panelId}"]`)
    await expect(panel).toHaveAttribute('role', 'tabpanel')
    await tabs.first().focus()
    await page.keyboard.press('ArrowDown')
    await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'true')
    await expect(tabs.nth(1)).toBeFocused()
    await expect(panel).toHaveAttribute(
      'aria-labelledby',
      (await tabs.nth(1).getAttribute('id')) ?? '',
    )
    await page.keyboard.press('End')
    await expect(tabs.nth(4)).toHaveAttribute('aria-selected', 'true')
    await page.keyboard.press('ArrowRight') // wraps
    await expect(tabs.first()).toHaveAttribute('aria-selected', 'true')
    await page.keyboard.press('Home')
    await expect(tabs.first()).toBeFocused()
  })

  test('gallery follows the photo count: 12 photos, 1 photo, 5 photos', async ({ page }) => {
    await open(page)
    const tabs = page.getByRole('tablist', { name: 'Room types' }).getByRole('tab')
    const stage = page.locator('#stay .stage')
    // Deluxe: 5 photos.
    await expect(stage.locator('.count')).toHaveText('1 / 5')
    await expect(page.locator('#stay .thumbs button')).toHaveCount(5)
    await page.getByRole('button', { name: 'Previous photo' }).click() // wraps to the last
    await expect(stage.locator('.count')).toHaveText('5 / 5')
    await page.getByRole('button', { name: 'Next photo' }).click()
    await expect(stage.locator('.count')).toHaveText('1 / 5')
    // Single hut: 12 photos.
    await tabs.nth(2).click()
    await expect(stage.locator('.count')).toHaveText('1 / 12')
    await expect(page.locator('#stay .thumbs button')).toHaveCount(12)
    await page.locator('#stay .thumbs button').nth(11).click()
    await expect(stage.locator('.count')).toHaveText('12 / 12')
    // Family hut: 1 photo, so no arrows, counter or thumbnails (and no layout jump).
    await tabs.nth(3).click()
    await expect(page.getByRole('button', { name: 'Next photo' })).toHaveCount(0)
    await expect(stage.locator('.count')).toHaveCount(0)
    await expect(page.locator('#stay .thumbs')).toHaveCount(0)
    await expect(page.getByRole('button', { name: 'View full size' })).toBeVisible()
  })

  test('swipe moves the photo only past 40px', async ({ page }) => {
    await open(page)
    const stage = page.locator('#stay .stage')
    await stage.scrollIntoViewIfNeeded()
    const box = (await stage.boundingBox())!
    const y = box.y + box.height / 2
    const drag = async (from: number, to: number) => {
      await page.mouse.move(from, y)
      await page.mouse.down()
      await page.mouse.move(to, y, { steps: 4 })
      await page.mouse.up()
    }
    const x = box.x + box.width / 2
    await drag(x, x - 30)
    await expect(stage.locator('.count')).toHaveText('1 / 5')
    await drag(x, x - 70)
    await expect(stage.locator('.count')).toHaveText('2 / 5')
    await drag(x, x + 70)
    await expect(stage.locator('.count')).toHaveText('1 / 5')
  })

  test('the lightbox traps focus, shows the caption, uses arrows and returns focus', async ({
    page,
  }) => {
    await open(page)
    const zoom = page.getByRole('button', { name: 'View full size' })
    await zoom.focus()
    await page.keyboard.press('Enter')
    const dialog = page.getByRole('dialog')
    await expect(dialog).toBeVisible()
    await expect(dialog.locator('figcaption')).toContainText('Deluxe Room')
    await expect(dialog.locator('figcaption')).toContainText('1 of 5')
    await page.keyboard.press('ArrowRight')
    await expect(dialog.locator('figcaption')).toContainText('2 of 5')
    for (let i = 0; i < 8; i++) {
      await page.keyboard.press('Tab')
      // Focus stays in the dialog (or leaves the page for the browser's own controls), never on the page behind.
      const behind = await page.evaluate(
        () =>
          document.activeElement !== document.body && !document.activeElement?.closest('dialog'),
      )
      expect(behind).toBe(false)
    }
    await page.keyboard.press('Escape')
    await expect(dialog).toBeHidden()
    await expect(zoom).toBeFocused()
    // The inline gallery followed the lightbox.
    await expect(page.locator('#stay .stage .count')).toHaveText('2 / 5')
  })
})

test.describe('Experiences, Kalam and distances', () => {
  test('experience tabs use arrow keys and the image grid fits 1, 3 and 6 photos', async ({
    page,
  }) => {
    await open(page)
    const tabs = page.getByRole('tablist', { name: 'Experiences' }).getByRole('tab')
    await expect(tabs).toHaveCount(3)
    await tabs.first().focus()
    const grid = (i: number) =>
      page.locator('#experiences [role="tabpanel"]').nth(i).locator('.xpics figure')
    await expect(grid(0)).toHaveCount(1)
    await page.keyboard.press('ArrowRight')
    await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'true')
    await expect(grid(1)).toHaveCount(3)
    await page.keyboard.press('ArrowRight')
    await expect(grid(2)).toHaveCount(6)
    const overflow = await page.evaluate(() => {
      const el = document.querySelector(
        '#experiences [role="tabpanel"]:not([hidden]) .xpics',
      ) as HTMLElement
      return el.scrollWidth - el.clientWidth
    })
    expect(overflow).toBeLessThanOrEqual(0)
  })

  test('the Kalam strip arrows are disabled at the ends', async ({ page }) => {
    await open(page)
    const kalam = page.locator('#kalam .kstrip')
    const prev = kalam.getByRole('button', { name: 'Previous slide' })
    const next = kalam.getByRole('button', { name: 'Next slide' })
    await kalam.scrollIntoViewIfNeeded()
    await expect(prev).toBeDisabled()
    for (let i = 0; i < 12 && (await next.isEnabled()); i++) {
      await next.click()
      await page.waitForTimeout(250)
    }
    await expect(next).toBeDisabled()
    await expect(prev).toBeEnabled()
  })

  test('distance chips hide places and say how many are shown', async ({ page }) => {
    await open(page)
    const status = page.locator('#kalam .dcount')
    const rows = page.locator('#kalam .drow')
    await expect(status).toHaveText('Showing 8 of 8 places')
    await expect(rows).toHaveCount(8)
    await expect(page.locator('#kalam .drow small', { hasText: '1 h 2 min' })).toHaveCount(1)
    await page.getByRole('button', { name: 'Under 30 min' }).click()
    await expect(status).toHaveText('Showing 2 of 8 places')
    await expect(rows).toHaveCount(2)
    await page.getByRole('button', { name: 'Under 1 hour' }).click()
    await expect(status).toHaveText('Showing 4 of 8 places')
    await page.getByRole('button', { name: 'Under 1.5 hours' }).click()
    await expect(status).toHaveText('Showing 7 of 8 places')
    await page.getByRole('button', { name: 'Show all' }).last().click()
    await expect(rows).toHaveCount(8)
  })

  test('bar widths are km over the longest and equal km are equal', async ({ page }) => {
    await open(page)
    await page.locator('#kalam .dist').scrollIntoViewIfNeeded()
    await page.waitForTimeout(1200)
    const widths = await page.locator('#kalam .drow').evaluateAll((els) =>
      els.map((row) => {
        const bar = row.querySelector('.tr i') as HTMLElement
        const track = row.querySelector('.tr') as HTMLElement
        return Math.round(
          (bar.getBoundingClientRect().width / track.getBoundingClientRect().width) * 100,
        )
      }),
    )
    expect(widths.at(-1)).toBe(100) // Gabral Valley, 41 km, the longest
    expect(widths[2]).toBe(widths[3]) // Matiltan and Utror are both 13.4 km
    expect(widths[0]).toBe(10) // 3.9 / 41
  })
})

test.describe('Reviews', () => {
  test('a review without consent never renders', async ({ page }) => {
    await open(page)
    expect(await page.content()).not.toContain('NO CONSENT')
    expect(await page.content()).not.toContain('no recorded consent')
  })

  test('four reviews: dots are labelled, the pause works and nothing is announced', async ({
    page,
  }) => {
    test.setTimeout(60_000)
    await open(page)
    const section = page.locator('#reviews')
    await section.locator('.qbox').evaluate((el) => el.scrollIntoView({ block: 'center' }))
    await expect(section.locator('[aria-live]')).toHaveCount(0)
    const dots = section.getByRole('group', { name: 'Choose a review' }).getByRole('button')
    await expect(dots).toHaveCount(4)
    await expect(dots.first()).toHaveAttribute('aria-label', /Review by .*Guest A/)
    const quote = section.locator('blockquote')
    const first = await quote.textContent()
    // It advances by itself about every 7 seconds while the block is on screen.
    await expect(quote).not.toHaveText(first ?? '', { timeout: 12_000 })
    // Pause stops it for good.
    await section.getByRole('button', { name: 'Pause automatic reviews' }).click()
    await expect(section.getByRole('button', { name: 'Play automatic reviews' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    const held = await quote.textContent()
    await page.waitForTimeout(9000)
    await expect(quote).toHaveText(held ?? '')
    // A dot picks a review.
    await dots.nth(3).click()
    await expect(dots.nth(3)).toHaveAttribute('aria-current', 'true')
    await expect(quote).toContainText('Guest D')
  })

  test('under reduced motion nothing advances and there is no pause button', async ({
    browser,
  }) => {
    const context = await browser.newContext({ reducedMotion: 'reduce' })
    const page = await context.newPage()
    await page.clock.install({ time: new Date('2026-12-15T12:00:00Z') })
    await open(page)
    const section = page.locator('#reviews')
    await section.scrollIntoViewIfNeeded()
    const quote = section.locator('blockquote')
    const first = await quote.textContent()
    await page.clock.runFor(30000)
    await expect(quote).toHaveText(first ?? '')
    await expect(section.getByRole('button', { name: /automatic reviews/ })).toHaveCount(0)
    await context.close()
  })
})

test.describe('Packages and the enquiry form', () => {
  test('a package button opens the form with that package chosen', async ({ page }) => {
    await open(page)
    const buttons = page.getByRole('link', { name: /Enquire about this package/ })
    await expect(buttons).toHaveCount(4)
    await buttons.nth(1).click()
    await expect(page).toHaveURL(/\?package=.*#visit/)
    await expect(page.getByLabel('Package', { exact: true })).toHaveValue('Pages: Package 2')
    expect(await page.locator('body').innerText()).not.toMatch(/Rs\.? ?\d|PKR|\$\s?\d/)
  })

  test('validation errors are accessible, and a valid form is really sent', async ({ page }) => {
    // Its own visitor address, so the send limit of other tests does not count against it.
    await page.context().setExtraHTTPHeaders({
      'x-forwarded-for': `10.9.${Date.now() % 250}.${(Date.now() >> 3) % 250}`,
    })
    await open(page)
    const form = page.locator('form.eform')
    await form.getByRole('button', { name: 'Send enquiry' }).click()
    await expect(form.getByRole('alert').first()).toBeVisible()
    await expect(page.getByLabel('Check-in', { exact: true })).toBeFocused()
    await expect(page.getByLabel('Check-in', { exact: true })).toHaveAttribute(
      'aria-invalid',
      'true',
    )
    const described = await page
      .getByLabel('Check-in', { exact: true })
      .getAttribute('aria-describedby')
    await expect(page.locator(`[id="${described}"]`)).toContainText('Choose a check-in date')
    await expect(form.getByText('Enter your name')).toBeVisible()
    await expect(form.getByText('Enter a valid email')).toBeVisible()
    await expect(form.getByText('Tick the box')).toBeVisible()

    // Dates in the past, an inverted range, and a stay that is too long.
    await page.getByLabel('Check-in', { exact: true }).fill('2020-01-01')
    await page.getByLabel('Check-out', { exact: true }).fill('2019-12-01')
    await form.getByRole('button', { name: 'Send enquiry' }).click()
    await expect(form.getByText('Check-in cannot be in the past')).toBeVisible()
    await expect(form.getByText('Check-out must be after check-in')).toBeVisible()
    await page.getByLabel('Check-in', { exact: true }).fill('2030-01-01')
    await page.getByLabel('Check-out', { exact: true }).fill('2030-06-01')
    await form.getByRole('button', { name: 'Send enquiry' }).click()
    await expect(form.getByText('more than 60 nights')).toBeVisible()

    // Guests outside 1 to 50.
    await page.getByLabel('Check-out', { exact: true }).fill('2030-01-05')
    for (const guests of ['0', '51']) {
      await page.getByLabel('Guests', { exact: true }).fill(guests)
      await form.getByRole('button', { name: 'Send enquiry' }).click()
      await expect(form.getByText('number of guests from 1 to 50')).toBeVisible()
    }
    // Errors clear as soon as the field is fixed.
    await page.getByLabel('Guests', { exact: true }).fill('2')
    await expect(form.getByText('number of guests from 1 to 50')).toHaveCount(0)

    // A fully valid form goes through the real pipeline and ends with a reference number.
    const email = `hotel-${Date.now()}@hotel-e2e.example`
    await page.getByLabel('Check-in', { exact: true }).fill('2030-01-01')
    await page.getByLabel('Check-out', { exact: true }).fill('2030-01-04')
    await page.getByLabel('Your name', { exact: true }).fill('Ada Lovelace')
    await page.getByLabel('Email', { exact: true }).fill(email)
    await page.getByLabel(/I agree/).check()
    await form.getByRole('button', { name: 'Send enquiry' }).click()
    const result = form.getByRole('status').locator('.eform__result--ok')
    await expect(result).toContainText('Your enquiry is with the hotel', { timeout: 30_000 })
    const reference = (await result.locator('strong').innerText()).trim()
    expect(reference).toMatch(/^CEMS-/)
    const doc = await waitForEnquiry(reference, { delivered: true })
    expect(doc?.business).toBe('hospitality')
    expect(doc?.type).toBe('hotel')
    expect(doc?.hotel?.guests).toBe(2)
    expect(doc?.notification?.status).toBe('sent')
    expect(doc?.autoReply?.status).toBe('sent')
  })

  test('contact cards use real links and the solar link goes to Energy', async ({ page }) => {
    await open(page)
    await expect(page.locator('.vc[href^="tel:+"]')).toHaveCount(1)
    await expect(page.locator('.vc[href^="mailto:"]')).toHaveCount(1)
    await expect(page.getByRole('link', { name: /See CEMS Energy/ })).toHaveAttribute(
      'href',
      '/businesses/energy',
    )
    const others = await page
      .locator('#others a')
      .evaluateAll((els) => els.map((e) => e.getAttribute('href')))
    expect(others.length).toBeGreaterThan(2)
    expect(others.every((h) => h?.startsWith('/businesses/'))).toBe(true)
  })
})

test.describe('Accessibility', () => {
  for (const scheme of ['light', 'dark'] as const) {
    test(`no serious or critical axe issues (${scheme})`, async ({ browser }) => {
      const context = await browser.newContext({ colorScheme: scheme })
      const page = await context.newPage()
      await page.goto(URL)
      const results = await new AxeBuilder({ page }).analyze()
      const bad = results.violations.filter((v) => ['serious', 'critical'].includes(v.impact ?? ''))
      expect(
        bad.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`),
      ).toEqual([])
      await context.close()
    })
  }
})
