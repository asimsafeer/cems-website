/* eslint-disable @typescript-eslint/no-non-null-assertion -- tests assert on values they just read */
import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

import { watchProblems } from '../helpers/problems'

// Needs the content from `pnpm seed:pages`: about 40 projects (null years and clients, two-tag
// hydropower plants, long titles, one with the minimum fields), five case studies, three published
// and redaction-checked documents with real PDFs, and one unredacted document that must stay private.

const EXPLORER = '#explore'
const results = (page: Page) => page.locator(`${EXPLORER} .pcard__link`)
const countLine = (page: Page) => page.locator(`${EXPLORER} .xp__count`)

async function open(page: Page, query = '') {
  await page.goto(`/projects${query}`)
  await page.waitForLoadState('load')
  // The explorer replaces the server's first page once the browser can read the address.
  await expect(page.locator('.xp[data-interactive="true"]')).toBeVisible()
}

const totalFrom = async (page: Page) => {
  const text = (await countLine(page).textContent()) ?? ''
  const match = /of (\d+) projects/.exec(text) ?? /all (\d+) project/.exec(text)
  return Number(match?.[1] ?? 0)
}

test.describe('Projects pages: no errors, no overflow', () => {
  for (const width of [320, 360, 768, 1280, 1920]) {
    for (const [name, path] of [
      ['projects', '/projects'],
      ['a project', '/projects/gabral-kalam-hydropower-plant'],
      ['a case study', '/case-studies/solar-power-for-92-schools-and-health-centres'],
    ] as const) {
      test(`${name} at ${width}px`, async ({ page }) => {
        await page.setViewportSize({ width, height: 900 })
        const watched = watchProblems(page)
        await page.goto(path)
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
})

test.describe('Explorer and the address bar', () => {
  test('a link with filters reproduces the same results and control states', async ({ page }) => {
    await open(page, '?biz=energy&sector=hydropower&sort=az&view=list')
    await expect(page.getByRole('button', { name: /^CEMS Energy/ })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    await expect(page.getByRole('button', { name: /^Hydropower/ })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    await expect(page.locator('.xp__sort select')).toHaveValue('az')
    await expect(page.locator('.ptable table')).toBeVisible()
    const titles = await page.locator('.ptable .pcard__link').allTextContents()
    expect(titles).toEqual(
      [...titles].sort((a, b) => a.localeCompare(b, 'en', { sensitivity: 'base', numeric: true })),
    )
    expect(titles).toContain('Gabral Kalam Hydropower Plant')
  })

  test('every control writes the address, and a reload keeps it', async ({ page }) => {
    await open(page)
    await page.getByRole('button', { name: /^CEMS Poultry/ }).click()
    await expect(page).toHaveURL(/biz=poultry/)
    await page.getByRole('button', { name: 'List' }).click()
    await expect(page).toHaveURL(/view=list/)
    await page.locator('.xp__sort select').selectOption('newest')
    await expect(page).toHaveURL(/sort=newest/)
    await page.reload()
    await expect(page.locator('.xp[data-interactive="true"]')).toBeVisible()
    await expect(page.getByRole('button', { name: /^CEMS Poultry/ })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    await expect(page.locator('.ptable table')).toBeVisible()
    await page.getByRole('button', { name: 'Clear all filters' }).click()
    await expect(page).not.toHaveURL(/biz=/)
  })

  test('opening a project and going back restores the filters', async ({ page }) => {
    await open(page, '?sector=hydropower')
    await results(page).first().click()
    await expect(page).toHaveURL(/\/projects\/[^/?]+$/)
    await page.goBack()
    await expect(page.locator('.xp[data-interactive="true"]')).toBeVisible()
    await expect(page.getByRole('button', { name: /^Hydropower/ })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
  })

  test('malformed values are ignored without errors', async ({ page }) => {
    const watched = watchProblems(page)
    await open(page, '?year=abc&sort=zzz&biz=nope&view=grid&show=-5&doc=maybe')
    await expect(page.locator('.xp__sort select')).toHaveValue('featured')
    await expect(page.getByRole('button', { name: 'Cards' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    await expect(page.getByRole('button', { name: 'Clear all filters' })).toHaveCount(0)
    expect(await results(page).count()).toBe(12)
    expect(watched.problems).toEqual([])
  })
})

test.describe('Search, filters, sort', () => {
  test('search finds by title, ignores accents, and treats regex characters as text', async ({
    page,
  }) => {
    await open(page)
    const input = page.getByRole('searchbox', { name: 'Search projects' })
    await input.fill('  CAFE zurich ')
    await expect(results(page)).toHaveCount(1)
    await expect(page).toHaveURL(/q=CAFE\+zurich|q=CAFE%20zurich/)
    for (const text of ['(', '[', '.*', '\\']) {
      await input.fill(text)
      await expect(page.locator('.xp__empty')).toBeVisible()
    }
    await input.fill('UNHCR')
    await expect(results(page)).toHaveCount(1)
    await input.fill('')
    await expect(results(page)).toHaveCount(12)
  })

  test('OR inside a group, AND between groups, and a shared project is listed once', async ({
    page,
  }) => {
    await open(page)
    await page.getByRole('button', { name: /^CEMS Energy/ }).click()
    await page.getByRole('button', { name: /^CEMS MEP/ }).click()
    await page.locator('.xp__sort select').selectOption('az')
    await page.getByRole('button', { name: /^Hydropower/ }).click()
    const titles = await results(page).allTextContents()
    expect(titles).toEqual([
      'Daral Khwar Hydropower Plant',
      'Gabral Kalam Hydropower Plant',
      'Karora Hydropower Plant',
    ])
    await page.getByRole('searchbox', { name: 'Search projects' }).fill('poultry')
    await expect(page.locator('.xp__empty')).toBeVisible()
    await expect(
      page.locator('.xp__empty').getByRole('button', { name: 'Clear all filters' }),
    ).toBeVisible()
  })

  test('sorts: featured puts flagships first, no project is lost under any sort', async ({
    page,
  }) => {
    await open(page, '?show=2000')
    const total = await totalFrom(page)
    const seen: Record<string, string[]> = {}
    for (const sort of ['featured', 'newest', 'oldest', 'az']) {
      await page.locator('.xp__sort select').selectOption(sort)
      await expect(page).toHaveURL(
        sort === 'featured' ? /^((?!sort=).)*$/ : new RegExp(`sort=${sort}`),
      )
      seen[sort] = await results(page).allTextContents()
      expect(seen[sort]).toHaveLength(total)
      expect(new Set(seen[sort]).size).toBe(total)
    }
    expect([...seen.featured!].sort()).toEqual([...seen.az!].sort())
    const flagshipsFirst = await page
      .locator(`${EXPLORER} .pcard`)
      .evaluateAll((cards) => cards.map((card) => Boolean(card.querySelector('.ptag--flag'))))
    await page.locator('.xp__sort select').selectOption('featured')
    const flags = await page
      .locator(`${EXPLORER} .pcard`)
      .evaluateAll((cards) => cards.map((card) => Boolean(card.querySelector('.ptag--flag'))))
    expect(flags.indexOf(false)).toBeGreaterThan(0)
    expect(flags.slice(flags.indexOf(false)).includes(true)).toBe(false)
    expect(flagshipsFirst).toHaveLength(total)
  })

  test('the list view is a table of real links and drops columns on narrow screens', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 900 })
    await open(page, '?view=list')
    await expect(page.locator('.ptable thead th:visible')).toHaveCount(6)
    await page.setViewportSize({ width: 800, height: 900 })
    await expect(page.locator('.ptable thead th:visible')).toHaveCount(4)
    await page.setViewportSize({ width: 500, height: 900 })
    await expect(page.locator('.ptable thead th:visible')).toHaveCount(3)
    expect(await page.locator('.ptable .pcard__link').first().getAttribute('href')).toMatch(
      /^\/projects\//,
    )
  })
})

test.describe('Show more', () => {
  for (const view of ['cards', 'list']) {
    test(`${view}: adds 12, never repeats or skips, and moves focus to the first new item`, async ({
      page,
    }) => {
      await open(page, `?view=${view}`)
      const link = page.locator(`${EXPLORER} [data-result-index]`)
      const total = await totalFrom(page)
      expect(total).toBeGreaterThan(24)
      expect(await link.count()).toBe(12)
      await page.getByRole('button', { name: /^Show \d+ more/ }).click()
      await expect(link).toHaveCount(24)
      await expect(page).toHaveURL(/show=24/)
      await expect(page.locator('[data-result-index="12"]')).toBeFocused()
      const indexes = await link.evaluateAll((els) =>
        els.map((el) => el.getAttribute('data-result-index')),
      )
      expect(indexes).toEqual(Array.from({ length: 24 }, (_, i) => String(i)))
      const titles = await link.allTextContents()
      expect(new Set(titles).size).toBe(24)
    })
  }

  test('the button goes away when everything is shown', async ({ page }) => {
    await open(page)
    const total = await totalFrom(page)
    for (let i = 0; i < Math.ceil(total / 12); i += 1) {
      const more = page.getByRole('button', { name: /^Show \d+ more/ })
      if ((await more.count()) === 0) break
      await more.click({ timeout: 2000 }).catch(() => undefined)
    }
    await expect(page.getByRole('button', { name: /^Show \d+ more/ })).toHaveCount(0)
    await expect(results(page)).toHaveCount(total)
    await expect(countLine(page)).toContainText(`all ${total} projects`)
  })
})

test.describe('Documents', () => {
  test('only redaction-checked documents are listed, with size and pages', async ({ page }) => {
    await open(page)
    const docs = page.locator('#documents .doc')
    await expect(docs).toHaveCount(3)
    await expect(page.locator('#documents')).not.toContainText('must stay private')
    await expect(docs.first()).toContainText(/\d+ (B|KB)/)
    await expect(docs.first()).toContainText(/\d+ pages?/)
  })

  test('"With a work order" matches the documents exactly', async ({ page }) => {
    await open(page)
    const links = await page.locator('#documents .doc__project').allTextContents()
    await page.getByRole('button', { name: /^With a work order/ }).click()
    await expect(results(page)).toHaveCount(new Set(links).size)
    const titles = await results(page).allTextContents()
    expect([...titles].sort()).toEqual([...new Set(links)].sort())
  })

  test('a document downloads', async ({ page }) => {
    await open(page)
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      page.locator('#documents .doc__get').first().click(),
    ])
    expect(download.suggestedFilename()).toMatch(/\.pdf$/)
  })

  test('the download works without JavaScript and is refused for anything unpublished', async ({
    browser,
  }) => {
    const context = await browser.newContext({ javaScriptEnabled: false })
    const page = await context.newPage()
    await page.goto('/projects')
    const href = await page.locator('#documents .doc__get').first().getAttribute('href')
    expect(href).toMatch(/^\/documents\/\d+\/download$/)
    const ok = await context.request.get(href!)
    expect(ok.status()).toBe(200)
    expect(ok.headers()['content-type']).toBe('application/pdf')
    expect(ok.headers()['content-disposition']).toMatch(/^attachment; filename=".+\.pdf"$/)
    expect((await ok.body()).subarray(0, 4).toString()).toBe('%PDF')
    expect((await context.request.get('/documents/99999999/download')).status()).toBe(404)
    expect((await context.request.get('/documents/abc/download')).status()).toBe(404)
    await context.close()
  })

  test('a project without documents shows no documents section', async ({ page }) => {
    await page.goto('/projects/only-the-minimum')
    await expect(page.getByRole('heading', { name: 'Documents' })).toHaveCount(0)
    await page.goto('/projects/solar-for-92-health-and-education-facilities')
    await expect(page.getByRole('heading', { name: 'Documents' })).toBeVisible()
  })
})

test.describe('Case studies', () => {
  test('tabs work from the keyboard and link to the full story', async ({ page }) => {
    await open(page)
    const tabs = page.getByRole('tablist', { name: 'Case studies' }).getByRole('tab')
    await expect(tabs).toHaveCount(5)
    await tabs.first().focus()
    await page.keyboard.press('ArrowRight')
    await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'true')
    await expect(tabs.nth(1)).toBeFocused()
    await page.keyboard.press('End')
    await expect(tabs.nth(4)).toHaveAttribute('aria-selected', 'true')
    await page.keyboard.press('ArrowRight')
    await expect(tabs.first()).toHaveAttribute('aria-selected', 'true')
    const panel = page.getByRole('tabpanel').filter({ visible: true }).first()
    await panel.getByRole('link', { name: 'Read the full story' }).click()
    await expect(page).toHaveURL(/\/case-studies\/[^/]+$/)
  })

  test('the hotel and farms story lists Hospitality and Poultry projects', async ({ page }) => {
    await open(page)
    await page.getByRole('tab', { name: 'Our hotel and farms' }).click()
    await page
      .getByRole('tabpanel')
      .filter({ visible: true })
      .getByRole('link', { name: /^See all .* projects$/ })
      .click()
    await expect(page).toHaveURL(/biz=hospitality,poultry/)
    await expect(page.getByRole('button', { name: /^CEMS Poultry/ })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
  })

  test('the story page shows tiles that match the numbers, stages and neighbours', async ({
    page,
  }) => {
    await page.goto('/case-studies/solar-power-for-92-schools-and-health-centres')
    await expect(page.locator('.tiles rect')).toHaveCount(92)
    await expect(page.locator('.tiles rect[data-tone="primary"]')).toHaveCount(16)
    await expect(page.getByRole('heading', { name: 'Challenge' })).toBeVisible()
    await expect(page.getByRole('link', { name: /Previous story/ })).toBeVisible()
    await expect(page.getByRole('link', { name: /Next story/ })).toBeVisible()
    expect((await page.goto('/case-studies/nope'))!.status()).toBe(404)
  })
})

test.describe('Growth chart and region bars', () => {
  test('a bar selects its year, with a per-business label', async ({ page }) => {
    await open(page)
    const bar = page.locator('.yr:not([disabled])').first()
    const label = (await bar.locator('.sr-only').textContent()) ?? ''
    expect(label).toMatch(/^\d{4}: \d+ projects?\. .+ \d+/)
    const year = label.slice(0, 4)
    await bar.click()
    await expect(page).toHaveURL(new RegExp(`year=${year}`))
    await expect(bar).toHaveAttribute('aria-pressed', 'true')
    await expect(page.getByRole('button', { name: new RegExp(`^Year ${year}`) })).toBeVisible()
    const shown = await results(page).count()
    expect(shown).toBeGreaterThan(0)
    await bar.click()
    await expect(page).not.toHaveURL(/year=/)
  })

  test('bars add up to the projects that have a year', async ({ page }) => {
    await open(page)
    const labels = await page
      .locator('.yr')
      .evaluateAll((els) => els.map((el) => el.querySelector('.sr-only')?.textContent ?? ''))
    const sum = labels.reduce((n, text) => n + Number(/: (\d+) project/.exec(text)?.[1] ?? 0), 0)
    const note = (await page.locator('.growth__note').textContent()) ?? ''
    const [, missing, total] = /(\d+) of (\d+)/.exec(note) ?? []
    expect(sum).toBe(Number(total) - Number(missing))
  })

  test('region bars select several regions', async ({ page }) => {
    await open(page)
    const bars = page.locator('.rg')
    await bars.nth(0).click()
    await bars.nth(1).click()
    await expect(page).toHaveURL(/region=[a-z]+,[a-z]+/)
    await expect(page.locator('.xp__chips .chip[aria-pressed="true"]')).toHaveCount(2)
  })
})

test.describe('Project pages', () => {
  test('a project with only the minimum fields has no dashes or empty labels', async ({ page }) => {
    await page.goto('/projects/only-the-minimum')
    const text = (await page.locator('main').innerText()) || ''
    expect(text).not.toMatch(/(^|\s)[—–-](\s|$)/)
    await expect(page.locator('.pd__facts dt')).toHaveText(['Sector'])
    await expect(page.getByRole('heading', { name: /Other projects in healthcare/i })).toBeVisible()
    expect(
      (await page.locator('.pd-others .pcard__link').allTextContents()).includes(
        'Only the minimum',
      ),
    ).toBe(false)
    expect(await page.locator('.pd-others .pcard').count()).toBeLessThanOrEqual(4)
  })

  test('a shared plant shows both business tags; unknown slugs are a 404', async ({ page }) => {
    await page.goto('/projects/gabral-kalam-hydropower-plant')
    await expect(page.locator('.pd-hero .ptag[data-biz]')).toHaveCount(2)
    expect((await page.goto('/projects/not-a-project'))!.status()).toBe(404)
  })
})

test.describe('Without JavaScript', () => {
  test.use({ javaScriptEnabled: false })
  test('the first twelve projects are in the page and filtering is not offered', async ({
    page,
  }) => {
    await page.goto('/projects')
    await expect(page.locator('#explore .pcard__link')).toHaveCount(12)
    await expect(page.locator('.xp__controls')).toBeHidden()
    await expect(page.locator('.xp__nojs')).toBeVisible()
  })
})

test.describe('Accessibility', () => {
  for (const path of [
    '/projects',
    '/projects/solar-for-92-health-and-education-facilities',
    '/case-studies/solar-power-for-92-schools-and-health-centres',
  ]) {
    for (const scheme of ['light', 'dark'] as const) {
      test(`${path} (${scheme}) has no serious axe issues`, async ({ page }) => {
        await page.emulateMedia({ colorScheme: scheme })
        await page.goto(path)
        await page.waitForLoadState('load')
        const found = await new AxeBuilder({ page }).analyze()
        const bad = found.violations.filter((v) => ['serious', 'critical'].includes(v.impact ?? ''))
        expect(
          bad.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(' | ')}`),
        ).toEqual([])
      })
    }
  }
})

test.describe('Speed', () => {
  test('filtering with a 4x slower CPU causes no layout shift and no long task', async ({
    page,
  }) => {
    await open(page)
    const cdp = await page.context().newCDPSession(page)
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 })
    await page.evaluate(() => {
      const w = window as unknown as { __cls: number; __long: number[] }
      w.__cls = 0
      w.__long = []
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries() as unknown as {
          value: number
          hadRecentInput: boolean
        }[])
          if (!entry.hadRecentInput) w.__cls += entry.value
      }).observe({ type: 'layout-shift', buffered: false })
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) w.__long.push(entry.duration)
      }).observe({ type: 'longtask', buffered: false })
    })
    await page.getByRole('button', { name: /^CEMS MEP/ }).click()
    await page.getByRole('button', { name: /^Healthcare/ }).click()
    await page.locator('.xp__sort select').selectOption('oldest')
    await page.getByRole('button', { name: 'List' }).click()
    await page.getByRole('searchbox', { name: 'Search projects' }).fill('project')
    await page.waitForTimeout(600)
    await page.getByRole('button', { name: 'Clear all filters' }).first().click()
    await page.waitForTimeout(400)
    const { cls, long } = await page.evaluate(() => {
      const w = window as unknown as { __cls: number; __long: number[] }
      return { cls: w.__cls, long: w.__long }
    })
    expect(cls).toBeLessThan(0.01)
    expect(Math.max(0, ...long)).toBeLessThan(100)
  })
})
