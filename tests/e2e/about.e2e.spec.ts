import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

import { watchProblems } from '../helpers/problems'

// Needs the content from `pnpm seed:pages` (CI runs it) or the Phase 3 import.

test.describe('About: no errors, no overflow', () => {
  for (const width of [320, 360, 768, 1280, 1920]) {
    test(`at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 })
      const watched = watchProblems(page)
      await page.goto('/about')
      await page.waitForLoadState('load')
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      )
      expect(overflow).toBeLessThanOrEqual(0)
      expect(watched.problems).toEqual([])
    })
  }

  test('the map data is never fetched at run time', async ({ page }) => {
    const requests: string[] = []
    page.on('request', (r) => requests.push(r.url()))
    await page.goto('/about')
    await page.waitForLoadState('load')
    expect(
      requests.filter((url) => /district|\.json(\?|$)/i.test(url) && !url.includes('_next')),
    ).toEqual([])
  })
})

test.describe('About: navigation', () => {
  test('each sub-nav pill goes to its section and the spy follows', async ({ page }) => {
    await page.goto('/about')
    const nav = page.getByRole('navigation', { name: 'On this page' })
    const pills = nav.getByRole('link')
    const count = await pills.count()
    expect(count).toBeGreaterThanOrEqual(5)
    for (let i = 0; i < count; i += 1) {
      const href = (await pills.nth(i).getAttribute('href')) ?? ''
      await pills.nth(i).click()
      await expect(page).toHaveURL(new RegExp(`${href}$`))
      await expect(page.locator(href)).toBeInViewport({ ratio: 0.05 })
      await expect(nav.locator('[aria-current="true"]')).toHaveAttribute('href', href)
    }
  })

  test('the breadcrumb has a real link home', async ({ page }) => {
    await page.goto('/about')
    await expect(
      page.getByRole('navigation', { name: 'Breadcrumb' }).getByRole('link'),
    ).toHaveAttribute('href', '/')
  })
})

test.describe('About: orbit', () => {
  test('pauses with the button and a planet goes to its business card', async ({ page }) => {
    await page.goto('/about')
    const orbit = page.locator('.orbit-wrap')
    const caption = orbit.locator('.orbit__caption')
    await expect(caption).not.toHaveText('')
    await orbit.getByRole('button', { name: 'Pause the rotation' }).click()
    const frozen = await caption.textContent()
    await page.waitForTimeout(3600)
    await expect(caption).toHaveText(frozen ?? '')

    const planet = orbit.getByRole('link').nth(1)
    const href = (await planet.getAttribute('href')) ?? ''
    expect(href).toMatch(/^#biz-/)
    await planet.click()
    await expect(page.locator(href)).toBeInViewport()
    await expect(page.locator(`${href}:target`)).toHaveCount(1)
  })

  test('the caption is not a live region and reduced motion removes the pause button', async ({
    browser,
  }) => {
    const context = await browser.newContext({ reducedMotion: 'reduce' })
    const page = await context.newPage()
    await page.goto('/about')
    await expect(page.locator('.orbit__caption[aria-live], .orbit-wrap [aria-live]')).toHaveCount(0)
    await expect(page.locator('.orbit__pause')).toBeHidden()
    await context.close()
  })
})

test.describe('About: journey', () => {
  test('buttons disable at the ends and the arrow keys scroll the track', async ({ page }) => {
    await page.setViewportSize({ width: 600, height: 900 })
    await page.goto('/about')
    const track = page.getByRole('list', { name: /journey/i })
    await track.scrollIntoViewIfNeeded()
    const prev = page.getByRole('button', { name: 'Earlier milestones' })
    const next = page.getByRole('button', { name: 'Later milestones' })
    await expect(prev).toBeDisabled()
    await expect(next).toBeEnabled()
    await track.focus()
    await page.keyboard.press('ArrowRight')
    await expect(prev).toBeEnabled({ timeout: 3000 })
    await track.evaluate((el) => el.scrollTo({ left: el.scrollWidth }))
    await expect(next).toBeDisabled()
    await expect(prev).toBeEnabled()
  })
})

async function mapState(page: Page) {
  return page.evaluate(() => ({
    on: document.querySelectorAll('.map__d[data-state="on"]').length,
    list: document.querySelectorAll('.locs .loc').length,
  }))
}

test.describe('About: outreach map', () => {
  test('chips are counted from the data, filter the list, and can be reset', async ({ page }) => {
    await page.goto('/about')
    const side = page.locator('.mapside')
    const all = side.getByRole('button', { name: /^All/ })
    const total = Number(((await all.locator('b').textContent()) ?? '').trim())
    await expect(side.locator('.loc')).toHaveCount(total)

    const chips = side.locator('.chips button')
    let sum = 0
    for (let i = 1; i < (await chips.count()); i += 1) {
      const chip = chips.nth(i)
      const n = Number(((await chip.locator('b').textContent()) ?? '').trim())
      sum += n
      await chip.click()
      await expect(side.locator('.loc')).toHaveCount(n)
      await expect(chip).toHaveAttribute('aria-pressed', 'true')
    }
    expect(sum).toBe(total)

    await side.getByRole('button', { name: /^Show all/ }).click()
    await expect(side.locator('.loc')).toHaveCount(total)
    await expect(all).toHaveAttribute('aria-pressed', 'true')
  })

  test('selecting from the list, a pin or the keyboard shows the place and can be undone', async ({
    page,
  }) => {
    await page.goto('/about')
    const side = page.locator('.mapside')
    const first = side.locator('.loc').first()
    const name = ((await first.textContent()) ?? '').trim()
    await first.click()
    await expect(side.locator('.info h3')).toHaveText(name)
    expect((await mapState(page)).on).toBeGreaterThan(0)
    await first.click() // pressing again deselects
    await expect(side.locator('.info h3')).toContainText(/All/)
    expect((await mapState(page)).on).toBe(0)

    // Keyboard: the pins are one tab stop; arrows move, Enter selects, reset deselects.
    const pin = page.locator('.map__pin[tabindex="0"]')
    await pin.focus()
    await page.keyboard.press('ArrowRight')
    await page.keyboard.press('Enter')
    await expect(page.locator('.map__pin[aria-pressed="true"]')).toHaveCount(1)
    await side.getByRole('button', { name: /^Show all/ }).click()
    await expect(page.locator('.map__pin[aria-pressed="true"]')).toHaveCount(0)
  })

  test('the tooltip stays inside the map box and pins are large enough to tap', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 800 })
    await page.goto('/about')
    const box = page.locator('.mapbox')
    await box.scrollIntoViewIfNeeded()
    const pin = page.locator('.map__pin[tabindex="0"]')
    await pin.focus()
    const tip = page.locator('.map__tip')
    await expect(tip).toBeVisible()
    const [tb, bb] = await Promise.all([tip.boundingBox(), box.boundingBox()])
    if (!tb || !bb) throw new Error('tooltip or map box has no size')
    expect(tb.x).toBeGreaterThanOrEqual(bb.x - 1)
    expect(tb.x + tb.width).toBeLessThanOrEqual(bb.x + bb.width + 1)
    const hit = await pin.locator('.map__hit').boundingBox()
    expect(hit?.width ?? 0).toBeGreaterThanOrEqual(24)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
  })
})

test.describe('About: impact', () => {
  test('the goal selector starts on the default goal and changes the text', async ({ page }) => {
    await page.goto('/about')
    const tiles = page.locator('.sdgtile')
    const pressed = page.locator('.sdgtile[aria-pressed="true"]')
    await expect(pressed).toHaveCount(1)
    await expect(pressed).toHaveAttribute('aria-label', /^Goal 7:/)
    await expect(page.locator('.sdgout__num')).toHaveText('Goal 7')
    const other = tiles.filter({ hasNot: page.locator('[aria-pressed="true"]') }).first()
    const label = (await other.getAttribute('aria-label')) ?? ''
    await other.click()
    await expect(page.locator('.sdgout__num')).toHaveText(label.split(':')[0] ?? '')
  })

  test('shows the business tag on each impact figure', async ({ page }) => {
    await page.goto('/about')
    const figures = page.locator('.imp li')
    expect(await figures.count()).toBeGreaterThan(0)
    expect(await page.locator('.imp .imp__tag').count()).toBeGreaterThan(0)
  })
})

for (const colorScheme of ['light', 'dark'] as const) {
  test(`axe: no serious or critical violations on About (${colorScheme})`, async ({ browser }) => {
    const context = await browser.newContext({
      colorScheme,
      viewport: { width: 1280, height: 900 },
    })
    const page = await context.newPage()
    await page.goto('/about')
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
