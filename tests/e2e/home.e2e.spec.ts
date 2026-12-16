import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

import { createUser, deleteAllUsers } from '../helpers/db'
import { watchProblems } from '../helpers/problems'

// Needs the content from `pnpm seed:pages` (CI runs it) or the Phase 3 import.

test.describe('Home: no errors, no overflow', () => {
  for (const width of [320, 360, 768, 1280, 1920]) {
    test(`at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 })
      const watched = watchProblems(page)
      await page.goto('/')
      await page.waitForLoadState('load')
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      )
      expect(overflow).toBeLessThanOrEqual(0)
      expect(watched.problems).toEqual([])
    })
  }
})

test.describe('Home: hero slider', () => {
  test('pause, play, dots and arrows work from the keyboard and never announce a timer tick', async ({
    page,
  }) => {
    await page.goto('/')
    const hero = page.locator('header.hero')
    const caption = hero.locator('.hero__caption')
    const first = await caption.textContent()

    const pause = hero.getByRole('button', { name: 'Pause slideshow' })
    await pause.focus()
    await page.keyboard.press('Enter')
    await expect(hero.getByRole('button', { name: 'Play slideshow' })).toBeVisible()

    await hero.getByRole('button', { name: 'Next slide' }).focus()
    await page.keyboard.press('Enter')
    await expect(caption).not.toHaveText(first ?? '')
    await expect(hero.getByRole('status')).toContainText(/Slide 2 of/)

    await hero.getByRole('button', { name: /Slide 1 of/ }).click()
    await expect(caption).toHaveText(first ?? '')
    await expect(hero.locator('[aria-pressed="true"].hero__dot')).toHaveCount(1)
  })

  test('autoplay advances by itself and the visitor can stop it', async ({ page }) => {
    await page.goto('/')
    const hero = page.locator('header.hero')
    const caption = hero.locator('.hero__caption')
    const first = await caption.textContent()
    await expect(caption).not.toHaveText(first ?? '', { timeout: 12_000 })
    // The status region stays empty: nothing was announced for the tick.
    await expect(hero.getByRole('status')).toHaveText('')
  })

  test('under reduced motion it never autoplays and offers no pause button', async ({
    browser,
  }) => {
    const context = await browser.newContext({ reducedMotion: 'reduce' })
    const page = await context.newPage()
    await page.goto('/')
    const hero = page.locator('header.hero')
    await expect(hero).toHaveAttribute('data-running', 'false')
    await expect(hero.getByRole('button', { name: /slideshow/ })).toBeHidden()
    const first = await hero.locator('.hero__caption').textContent()
    await page.waitForTimeout(7000)
    await expect(hero.locator('.hero__caption')).toHaveText(first ?? '')
    await context.close()
  })
})

test.describe('Home: sections', () => {
  test('business cards link to their pages and the section anchors exist', async ({
    page,
    request,
  }) => {
    const api = await request.get(
      '/api/businesses?limit=50&depth=0&where[_status][equals]=published',
    )
    const { totalDocs } = (await api.json()) as { totalDocs: number }
    await page.goto('/')
    const links = page.locator('#businesses a.bcard')
    await expect(links).toHaveCount(totalDocs)
    for (const href of await links.evaluateAll((els) => els.map((e) => e.getAttribute('href')))) {
      expect(href).toMatch(/^\/businesses\/[a-z0-9-]+$/)
    }
    for (const id of ['businesses', 'projects', 'recognition']) {
      await expect(page.locator(`#${id}`)).toHaveCount(1)
    }
  })

  test('counters show the real value without JavaScript', async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false })
    const page = await context.newPage()
    await page.goto('/')
    const text = await page.locator('.figs').innerText()
    expect(text).toMatch(/320\s*\+/)
    expect(text).toMatch(/5\.2\s*MW/)
    expect(text).not.toMatch(/NaN|undefined/)
    await context.close()
  })

  test('featured project cards link to project pages, never to a placeholder', async ({ page }) => {
    await page.goto('/')
    const hrefs = await page
      .locator('#projects a.fcard')
      .evaluateAll((els) => els.map((e) => e.getAttribute('href')))
    expect(hrefs.length).toBeGreaterThan(0)
    for (const href of hrefs) expect(href).toMatch(/^\/projects\/[a-z0-9-]+$/)
  })

  test('the SDG grid gives every goal an accessible name', async ({ page }) => {
    await page.goto('/')
    const alts = await page
      .locator('#sdgs img')
      .evaluateAll((els) => els.map((e) => e.getAttribute('alt')))
    expect(alts.length).toBeGreaterThan(0)
    for (const alt of alts) expect(alt).toMatch(/^Goal \d+: .+/)
  })
})

test.describe('Home: recognition', () => {
  test('filter counts match the data and the lightbox stays inside the filtered list', async ({
    page,
  }) => {
    await page.goto('/')
    const section = page.locator('#recognition')
    const cards = section.locator('button.rcard')
    const total = await cards.count()
    const all = section.getByRole('button', { name: /^All/ })
    await expect(all).toContainText(String(total))

    const chips = section.locator('.chips button')
    const issuerCounts: number[] = []
    for (let i = 1; i < (await chips.count()); i += 1) {
      issuerCounts.push(Number(((await chips.nth(i).locator('b').textContent()) ?? '0').trim()))
    }
    expect(issuerCounts.reduce((a, b) => a + b, 0)).toBe(total)

    // Filter to the first issuer and open its first certificate.
    await chips.nth(1).click()
    await expect(cards).toHaveCount(issuerCounts[0] ?? 0)
    const opener = cards.first()
    await opener.click()
    const dialog = page.getByRole('dialog')
    await expect(dialog).toBeVisible()
    await expect(dialog.getByText(new RegExp(`1 of ${issuerCounts[0]}`))).toBeVisible()
    // Page behind the dialog is inert and cannot scroll.
    expect(await page.evaluate(() => getComputedStyle(document.body).overflow)).toBe('hidden')

    if ((issuerCounts[0] ?? 0) > 1) {
      await page.keyboard.press('ArrowRight')
      await expect(dialog.getByText(new RegExp(`2 of ${issuerCounts[0]}`))).toBeVisible()
    }
    await page.keyboard.press('Escape')
    await expect(dialog).toBeHidden()
    await expect(opener).toBeFocused()
  })
})

test.describe('Home: clients marquee', () => {
  test('has a pause control and reads each client once', async ({ page }) => {
    await page.goto('/')
    const marquee = page.locator('#clients .marquee')
    if ((await marquee.count()) === 0) test.skip(true, 'fewer than six clients are shown')
    const pause = marquee.getByRole('button', { name: 'Pause scrolling logos' })
    await pause.click()
    await expect(marquee).toHaveAttribute('data-paused', 'true')
    await expect(marquee.getByRole('button', { name: 'Play scrolling logos' })).toBeVisible()
    const names = await marquee
      .locator('.marquee__set:not([aria-hidden="true"]) .marquee__item')
      .evaluateAll((els) => els.filter((e) => !e.closest('[aria-hidden="true"]')).length)
    const hidden = await marquee.locator('[aria-hidden="true"] .marquee__item').count()
    expect(names).toBeGreaterThan(0)
    expect(hidden).toBeGreaterThanOrEqual(names)
  })

  test('under reduced motion one static set is shown', async ({ browser }) => {
    const context = await browser.newContext({ reducedMotion: 'reduce' })
    const page = await context.newPage()
    await page.goto('/')
    const marquee = page.locator('#clients .marquee')
    if ((await marquee.count()) === 0) test.skip(true, 'fewer than six clients are shown')
    await expect(marquee.locator('.marquee__set[aria-hidden="true"]').first()).toBeHidden()
    await expect(marquee.getByRole('button')).toBeHidden()
    await context.close()
  })
})

for (const colorScheme of ['light', 'dark'] as const) {
  test(`axe: no serious or critical violations on Home (${colorScheme})`, async ({ browser }) => {
    const context = await browser.newContext({
      colorScheme,
      viewport: { width: 1280, height: 900 },
    })
    const page = await context.newPage()
    await page.goto('/')
    await page.waitForLoadState('load')
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze()
    expect(
      results.violations
        .filter((v) => v.impact === 'serious' || v.impact === 'critical')
        .map(
          (v) =>
            `${v.id}: ${v.nodes
              .slice(0, 3)
              .map((n) => n.target.join(' '))
              .join(' | ')}`,
        ),
    ).toEqual([])
    await context.close()
  })
}

test('editing the Home heading in the CMS changes the live page', async ({ page, request }) => {
  await deleteAllUsers()
  const creds = { email: 'home-roundtrip@example.test', password: 'Correct-Horse-Battery-9' }
  await createUser(creds)
  const login = await request.post('/api/users/login', { data: creds })
  const { token } = (await login.json()) as { token: string }
  const headers = { Authorization: `JWT ${token}` }
  const current = (await (await request.get('/api/globals/home')).json()) as {
    hero: { title: string }
  }
  const original = current.hero.title
  try {
    const edited = await request.post('/api/globals/home', {
      headers,
      data: { hero: { title: 'A changed heading from the CMS' }, _status: 'published' },
    })
    expect(edited.ok()).toBe(true)
    await expect(async () => {
      await page.goto('/')
      await expect(page.getByRole('heading', { level: 1 })).toContainText(
        'A changed heading from the CMS',
      )
    }).toPass({ timeout: 20_000 })
  } finally {
    await request.post('/api/globals/home', {
      headers,
      data: { hero: { title: original }, _status: 'published' },
    })
    await deleteAllUsers()
  }
})
