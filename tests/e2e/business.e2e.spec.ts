import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

import { watchProblems } from '../helpers/problems'

// Needs the content from `pnpm seed:pages` (CI runs it) or the Phase 3 import.

const PAGES = ['energy', 'mep', 'om'] as const

test.describe('Business pages: no errors, no overflow', () => {
  for (const slug of PAGES) {
    for (const width of [320, 360, 768, 1280, 1920]) {
      test(`${slug} at ${width}px`, async ({ page }) => {
        await page.setViewportSize({ width, height: 900 })
        const watched = watchProblems(page)
        await page.goto(`/businesses/${slug}`)
        await page.waitForLoadState('load')
        await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
        )
        expect(overflow).toBeLessThanOrEqual(0)
        expect(watched.problems).toEqual([])
      })
    }
  }

  test('an unknown business is a 404', async ({ request }) => {
    expect((await request.get('/businesses/nonsense')).status()).toBe(404)
  })
})

test.describe('Business pages: sub-nav lists only sections that exist', () => {
  for (const slug of PAGES) {
    test(slug, async ({ page }) => {
      await page.goto(`/businesses/${slug}`)
      const pills = page.getByRole('navigation', { name: 'On this page' }).getByRole('link')
      const hrefs = await pills.evaluateAll((els) => els.map((e) => e.getAttribute('href') ?? ''))
      expect(hrefs.length).toBeGreaterThan(5)
      for (const href of hrefs) {
        await expect(page.locator(`[id="${href.slice(1)}"]`), href).toHaveCount(1)
      }
    })
  }
})

test.describe('Services, orbit and stepper', () => {
  test('the first service is selected on load and arrows move through the tabs', async ({
    page,
  }) => {
    await page.goto('/businesses/energy')
    const tabs = page.getByRole('tablist', { name: 'Services' }).getByRole('tab')
    await expect(tabs.first()).toHaveAttribute('aria-selected', 'true')
    await expect(tabs.first()).toHaveAttribute('tabindex', '0')
    await expect(tabs.nth(1)).toHaveAttribute('tabindex', '-1')
    await expect(page.getByRole('tabpanel', { name: /Service 1/ })).toBeVisible()
    await tabs.first().focus()
    await page.keyboard.press('ArrowDown')
    await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'true')
    await page.keyboard.press('End')
    await expect(tabs.last()).toHaveAttribute('aria-selected', 'true')
    await page.keyboard.press('Home')
    await expect(tabs.first()).toHaveAttribute('aria-selected', 'true')
  })

  test('the first service is selected on MEP and O&M too', async ({ page }) => {
    for (const slug of ['mep', 'om']) {
      await page.goto(`/businesses/${slug}`)
      const first = page.getByRole('tablist', { name: 'Services' }).getByRole('tab').first()
      await expect(first).toHaveAttribute('aria-selected', 'true')
    }
  })

  test('the orbit pauses, points on focus, and "Explore this service" selects it', async ({
    page,
  }) => {
    await page.goto('/businesses/energy')
    const orbit = page.locator('.orbit-wrap')
    await orbit.getByRole('button', { name: 'Pause the rotation' }).click()
    await orbit.getByRole('button', { name: 'Service 3' }).focus()
    await expect(orbit.locator('.orbit__caption')).toHaveText('Service 3')
    await orbit.getByRole('link', { name: /Explore this service/ }).click()
    await expect(page.getByRole('tab', { name: /Service 3/ })).toHaveAttribute(
      'aria-selected',
      'true',
    )
    await expect(page.locator('#services')).toBeInViewport({ ratio: 0.1 })
  })

  test('the caption is not a live region', async ({ page }) => {
    await page.goto('/businesses/energy')
    await expect(page.locator('.orbit-wrap [aria-live]')).toHaveCount(0)
  })

  test('reduced motion removes the orbit autoplay', async ({ browser }) => {
    const context = await browser.newContext({ reducedMotion: 'reduce' })
    const page = await context.newPage()
    await page.goto('/businesses/energy')
    const caption = page.locator('.orbit__caption')
    const before = await caption.textContent()
    await page.waitForTimeout(3600)
    await expect(caption).toHaveText(before ?? '')
    await context.close()
  })

  test('the approach stepper is a tab set with progress and done marks', async ({ page }) => {
    await page.goto('/businesses/mep')
    const tabs = page.getByRole('tablist', { name: 'Project stages' }).getByRole('tab')
    await expect(tabs).toHaveCount(5)
    await expect(page.getByText('Stage 1 of 5')).toBeVisible()
    await tabs.first().focus()
    await page.keyboard.press('ArrowRight')
    await page.keyboard.press('ArrowRight')
    await expect(page.getByText('Stage 3 of 5')).toBeVisible()
    await expect(tabs.nth(1)).toHaveAttribute('data-done', 'true')
    await expect(tabs.nth(3)).toHaveAttribute('data-done', 'false')
    const controls = await tabs.nth(2).getAttribute('aria-controls')
    await expect(page.locator(`[id="${controls}"]`)).toHaveAttribute('role', 'tabpanel')
    // 80 * i / (n - 1): stage 3 of 5 is 40% of the bar.
    const width = await page
      .locator('.steps__bar span')
      .evaluate((el) => (el as HTMLElement).style.width)
    expect(width).toBe('40%')
    await page.keyboard.press('End')
    await expect(page.getByText('Stage 5 of 5')).toBeVisible()
  })
})

test.describe('Flagship block', () => {
  test('a bar is a pressable button and shows its note', async ({ page }) => {
    await page.goto('/businesses/energy')
    const bars = page.locator('.flagbar')
    await expect(bars).toHaveCount(3)
    await expect(bars.nth(1)).toContainText('1,500')
    await bars.first().click()
    await expect(bars.first()).toHaveAttribute('aria-pressed', 'true')
    await expect(page.locator('.flagbars__note')).toHaveText('The largest share.')
    await bars.nth(1).click()
    await expect(bars.first()).toHaveAttribute('aria-pressed', 'false')
  })

  test('cards have a details list and link to the project', async ({ page }) => {
    await page.goto('/businesses/energy')
    await expect(page.locator('.flagcard')).toHaveCount(4)
    await page.locator('.flagcard__more summary').first().click()
    await expect(page.locator('.flagcard__more').first()).toHaveAttribute('open', '')
    await expect(page.locator('.flagcard__go').first()).toHaveAttribute(
      'href',
      '/projects/pages-solar',
    )
    await expect(page.getByRole('link', { name: 'View all CEMS projects' })).toHaveAttribute(
      'href',
      '/projects?biz=energy',
    )
  })
})

test.describe('Photos', () => {
  test('the own-sites carousel counts and wraps', async ({ page }) => {
    await page.goto('/businesses/energy')
    const own = page.locator('#own')
    await expect(own.getByText('1 of 2').first()).toBeVisible()
    await own.getByRole('button', { name: 'Next photo' }).first().click()
    await expect(own.getByText('2 of 2').first()).toBeVisible()
    await own.getByRole('button', { name: 'Next photo' }).first().click()
    await expect(own.getByText('1 of 2').first()).toBeVisible()
    await expect(own.getByText('193').first()).toBeVisible()
  })

  test('gallery credit is at least 14px and every image has alt text', async ({ page }) => {
    await page.goto('/businesses/mep')
    const credit = page.locator('.credit').first()
    const size = await credit.evaluate((el) => Number.parseFloat(getComputedStyle(el).fontSize))
    expect(size).toBeGreaterThanOrEqual(14)
    const missing = await page.locator('main img:not([alt])').count()
    expect(missing).toBe(0)
  })
})

test.describe('Where we work', () => {
  test('type chips filter, a place can be selected, reset clears', async ({ page }) => {
    await page.goto('/businesses/energy')
    const where = page.locator('#where')
    await where.getByRole('button', { name: /^Solar design/ }).click()
    await expect(where.getByRole('button', { name: /^Solar design/ })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    await where
      .getByRole('list', { name: 'List of places' })
      .getByRole('button', { name: 'Peshawar' })
      .click()
    await expect(where.locator('.info h3')).toHaveText('Peshawar')
    await where.getByRole('button', { name: /Show all places/ }).click()
    await expect(where.getByRole('button', { name: /^All work/ })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    await expect(where.locator('.info h3')).toHaveText('All places')
  })

  test('the counts and the heading follow the data', async ({ page }) => {
    await page.goto('/businesses/energy')
    const heading = await page.locator('#where-h').textContent()
    expect(heading).toMatch(/Energy work in 6 districts/)
    await expect(page.locator('#where .mstats')).toContainText('6')
  })

  test('"Show on the map" sets the filter and scrolls to the map', async ({ page }) => {
    await page.goto('/businesses/energy')
    await page.getByRole('tab', { name: /Service 1/ }).click()
    await page.getByRole('button', { name: /Show on the map/ }).click()
    await expect(page.locator('#where')).toBeInViewport({ ratio: 0.1 })
    await expect(
      page.locator('#where').getByRole('button', { name: /^Solar design/ }),
    ).toHaveAttribute('aria-pressed', 'true')
  })

  test('places outside Pakistan are listed under their own heading', async ({ page }) => {
    await page.goto('/businesses/mep')
    const where = page.locator('#where')
    await expect(where.getByRole('heading', { name: 'Outside Pakistan' })).toBeVisible()
    const outside = where.getByRole('list', { name: 'Outside Pakistan' })
    await expect(outside.getByRole('button')).toHaveText(['Saudi Arabia', 'Oman'])
    await outside.getByRole('button', { name: 'Oman' }).click()
    await expect(where.locator('.info h3')).toHaveText('Oman')
  })

  test('the side panel never overflows its column at 801 to 1100px', async ({ page }) => {
    for (const width of [801, 1000, 1100]) {
      await page.setViewportSize({ width, height: 800 })
      await page.goto('/businesses/mep')
      const result = await page.locator('#where .mapside').evaluate((el) => {
        const box = el.getBoundingClientRect()
        return { right: box.right, vw: document.documentElement.clientWidth, max: box.height }
      })
      expect(result.right).toBeLessThanOrEqual(result.vw)
      expect(result.max).toBeLessThanOrEqual(800)
    }
  })
})

test.describe('Solar estimator', () => {
  const kw = (page: Page) => page.locator('.est__grid div').nth(0).locator('dd')
  const input = (page: Page) => page.getByLabel('Monthly use in kWh')

  test('happy path: Clinic at Most is the default and a preset can be picked', async ({ page }) => {
    await page.goto('/businesses/energy#estimate')
    await expect(page.getByRole('button', { name: 'Clinic' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    await expect(kw(page)).toHaveText('37')
    await expect(page.locator('.est__grid dd').nth(1)).toHaveText('64')
    await page.getByRole('button', { name: 'Home' }).click()
    await expect(kw(page)).toHaveText('2.8')
    await expect(page.locator('.est__grid dd').nth(5)).toHaveText('142')
    await expect(page.getByRole('link', { name: 'Request a site assessment' })).toHaveAttribute(
      'href',
      /estimate-kw=2\.8/,
    )
  })

  test('typing clears the preset highlight; bad input shows a message, never NaN', async ({
    page,
  }) => {
    await page.goto('/businesses/energy')
    await input(page).fill('7000')
    await expect(page.getByRole('button', { name: 'Clinic' })).toHaveAttribute(
      'aria-pressed',
      'false',
    )
    for (const [typed, shown, message] of [
      ['', null, /Enter your monthly/],
      ['abc', null, /numbers only/],
      ['0', '50', /at least 50/],
      ['-20', '50', /at least 50/],
      ['49', '50', /at least 50/],
      ['10000000', '500000', /Above 500,000/],
      ['450.4', '450', null],
    ] as const) {
      await input(page).fill(typed)
      await input(page).blur()
      if (message) await expect(page.locator('.est__msg')).toHaveText(message)
      else await expect(page.locator('.est__msg')).toHaveCount(0)
      if (shown) await expect(input(page)).toHaveValue(shown)
      await expect(page.locator('.est__results')).not.toContainText(/NaN|Infinity/)
    }
  })

  test('50 and 500,000 are accepted as they are', async ({ page }) => {
    await page.goto('/businesses/energy')
    await input(page).fill('500000')
    await input(page).blur()
    await expect(page.locator('.est__msg')).toHaveCount(0)
    await page.getByRole('button', { name: /^All \(100%\)/ }).click()
    await expect(kw(page)).toHaveText('4,138')
    await expect(page.locator('.est__panels em')).toHaveText(/\+ 7,014 more/)
    await input(page).fill('50')
    await input(page).blur()
    await expect(page.locator('.est__msg')).toHaveCount(0)
  })

  test('the result is announced on commit, not on every slider tick', async ({ page }) => {
    await page.goto('/businesses/energy')
    const region = page.locator('.est [role="status"], #estimate [role="status"]')
    await expect(region).toHaveText('')
    await page.getByRole('button', { name: 'Home' }).click()
    await expect(region).toContainText('Estimate:')
  })

  test('the number field is focusable with a visible outline', async ({ page }) => {
    await page.goto('/businesses/energy')
    await input(page).focus()
    const outline = await input(page).evaluate((el) => getComputedStyle(el).outlineStyle)
    expect(outline).not.toBe('none')
  })
})

test.describe('Journey and impact', () => {
  test('arrow buttons disable at the ends of the track', async ({ page }) => {
    await page.setViewportSize({ width: 600, height: 900 })
    await page.goto('/businesses/energy')
    const journey = page.locator('#journey')
    await expect(journey.getByRole('button', { name: 'Earlier milestones' })).toBeDisabled()
    await journey.getByRole('button', { name: 'Later milestones' }).click()
    await expect(journey.getByRole('button', { name: 'Earlier milestones' })).toBeEnabled()
  })

  test('the first goal is selected and the selector works', async ({ page }) => {
    await page.goto('/businesses/mep')
    const tiles = page.locator('#impact .sdgtile')
    await expect(tiles.first()).toHaveAttribute('aria-pressed', 'true')
    await tiles.nth(1).click()
    await expect(tiles.nth(1)).toHaveAttribute('aria-pressed', 'true')
  })
})

test.describe('O&M', () => {
  test('the story switch shows 1 of 3 and 3 of 3, and announces only on a click', async ({
    page,
  }) => {
    await page.goto('/businesses/om')
    const story = page.locator('#story')
    await story.getByRole('button', { name: '2020' }).click()
    await expect(story.locator('.story__fig')).toContainText('1 of 3')
    await expect(story.locator('.story__cogs [data-on="true"]')).toHaveCount(1)
    await story.getByRole('button', { name: '2026' }).click()
    await expect(story.locator('.story__fig')).toContainText('3 of 3')
    await expect(story.locator('[role="status"]')).toContainText('2026')
  })

  test('it moves to 2026 by itself only if the visitor has not touched it', async ({ page }) => {
    await page.goto('/businesses/om')
    await page.locator('#story').scrollIntoViewIfNeeded()
    await expect(page.locator('#story .story__fig')).toContainText('3 of 3', { timeout: 6000 })
  })

  test('the journey road: buttons disable at the ends and the card follows', async ({ page }) => {
    await page.goto('/businesses/om')
    const road = page.locator('#journey')
    await road.getByRole('button', { name: 'Pause the journey' }).click()
    await expect(road.getByRole('button', { name: 'Previous stop' })).toBeDisabled()
    await road.getByRole('button', { name: 'Next stop' }).click()
    await expect(road.getByRole('button', { name: 'Previous stop' })).toBeEnabled()
    for (let i = 0; i < 4; i += 1) await road.getByRole('button', { name: 'Next stop' }).click()
    await expect(road.getByRole('button', { name: 'Next stop' })).toBeDisabled()
    await expect(road.locator('.road__held')).toContainText('3 of 3')
  })

  test('the Gantt axis sits at true positions and shows today', async ({ page }) => {
    await page.clock.install({ time: new Date('2026-12-15T12:00:00Z') })
    await page.goto('/businesses/om')
    const ticks = page.locator('.gantt__axis span')
    await expect(ticks.first()).toHaveText('2020')
    await expect(ticks.last()).toHaveText('2032')
    const left2026 = await ticks
      .filter({ hasText: '2026' })
      .evaluate((el) => Number.parseFloat((el as HTMLElement).style.left))
    expect(left2026).toBeGreaterThan(49)
    expect(left2026).toBeLessThan(51)
    const now = await page
      .locator('.grow__now')
      .first()
      .evaluate((el) => Number.parseFloat((el as HTMLElement).style.left))
    expect(now).toBeGreaterThan(57)
    expect(now).toBeLessThan(59)
  })

  test('a Gantt row selects and shows its scope', async ({ page }) => {
    await page.goto('/businesses/om')
    await page.locator('.grow').nth(1).click()
    await expect(page.locator('.gantt__out h3')).toHaveText('Lifts and escalators')
  })

  test('route: all 33 stations are reachable by keyboard and selectable', async ({ page }) => {
    await page.goto('/businesses/om')
    const stations = page.locator('#where .stn')
    await expect(stations).toHaveCount(33)
    await stations.first().focus()
    for (let i = 0; i < 32; i += 1) await page.keyboard.press('ArrowRight')
    await expect(stations.last()).toBeFocused()
    await page.keyboard.press('Enter')
    await expect(page.locator('#where .info h3')).toHaveText('Station 33')
    await expect(page.locator('#where .info')).toContainText('Station 33 of 33')
    await expect(page.locator('#where .info')).toContainText('Chamkani depot')
    await page.keyboard.press('Home')
    await expect(stations.first()).toBeFocused()
  })

  for (const width of [360, 1920]) {
    test(`route labels are not clipped at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 })
      await page.goto('/businesses/om')
      const clipped = await page.locator('#where .stn text').evaluateAll((texts) => {
        const svg = (texts[0] as unknown as SVGElement | undefined)?.ownerSVGElement
        if (!svg) return -1
        const box = svg.getBoundingClientRect()
        return texts.filter((t) => {
          const r = t.getBoundingClientRect()
          return r.left < box.left - 1 || r.right > box.right + 1 || r.top < box.top - 1
        }).length
      })
      expect(clipped).toBe(0)
    })
  }

  test('the vertical route has no overflow below 700px', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 900 })
    await page.goto('/businesses/om')
    await expect(page.locator('#where .route__svg')).toBeVisible()
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    )
    expect(overflow).toBeLessThanOrEqual(0)
  })
})

test.describe('Content rules on the rendered pages', () => {
  const visibleText = async (page: Page) =>
    page.evaluate(() => document.body.innerText + ' ' + document.title)

  test('Energy never mentions BRT, anywhere including the menu and other businesses', async ({
    page,
  }) => {
    await page.goto('/businesses/energy')
    expect(await visibleText(page)).not.toMatch(/\bBRT\b|bus rapid transit/i)
    const html = await page.content()
    expect(html).not.toMatch(/\bBRT\b|bus rapid transit/i)
    await page
      .getByRole('button', { name: /Businesses/ })
      .first()
      .click()
    expect(await page.getByRole('banner').innerText()).not.toMatch(/\bBRT\b/i)
  })

  for (const slug of PAGES) {
    test(`${slug} has no money, PO numbers or 74M`, async ({ page }) => {
      await page.goto(`/businesses/${slug}`)
      const text = await visibleText(page)
      expect(text).not.toMatch(/\b(?:PKR|Rs\.?|USD|US\$|EUR|GBP)\s?\d|[$₨€£]\s?\d/i)
      expect(text).not.toMatch(/\b(?:PO|WO|LOA)[\s#-]?\d{2,4}[-/]\d+/i)
      expect(text).not.toMatch(/\b74\s?M\b/)
    })
  }

  test('O&M states the BRT figures as approved, from stats', async ({ page }) => {
    await page.goto('/businesses/om')
    const text = await page.locator('main').innerText()
    // The counters show the number and its unit in separate elements.
    expect(text).toMatch(/300\s*300\s*M\+/)
    expect(text).toContain('journeys by the end of 2024')
    expect(text).toMatch(/345,000\s*345,000\s*\+/)
    expect(text).not.toMatch(/\b74\s?M/)
  })
})

test.describe('Accessibility', () => {
  for (const slug of PAGES) {
    for (const scheme of ['light', 'dark'] as const) {
      test(`${slug} (${scheme}) has no serious or critical axe issues`, async ({ browser }) => {
        const context = await browser.newContext({ colorScheme: scheme })
        const page = await context.newPage()
        await page.goto(`/businesses/${slug}`)
        const results = await new AxeBuilder({ page }).analyze()
        const bad = results.violations.filter((v) =>
          ['serious', 'critical'].includes(v.impact ?? ''),
        )
        expect(
          bad.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`),
        ).toEqual([])
        await context.close()
      })
    }
  }
})
