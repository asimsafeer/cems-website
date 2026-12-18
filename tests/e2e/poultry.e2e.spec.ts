/* eslint-disable @typescript-eslint/no-non-null-assertion -- tests assert on values they just read */
import AxeBuilder from '@axe-core/playwright'
import { expect, request, test, type Page } from '@playwright/test'

import { createUser, deleteAllUsers } from '../helpers/db'
import { watchProblems } from '../helpers/problems'

// Needs the content from `pnpm seed:pages` (CI runs it): two farms (102,000 + 26,000 birds, 6 flocks
// a year, 121 + 48 kW), four biosecurity layers, six environment items, five cycle steps.

const URL = '/businesses/poultry'
const SITE = process.env.NEXT_PUBLIC_SERVER_URL ?? 'http://localhost:3000'

async function open(page: Page) {
  await page.goto(URL)
  await page.waitForLoadState('load')
}

test.describe('Poultry: no errors, no overflow', () => {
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

  test('the hero caption stays inside the viewport at small widths', async ({ page }) => {
    for (const width of [320, 360, 480, 768, 1280]) {
      await page.setViewportSize({ width, height: 900 })
      await open(page)
      const box = await page.locator('.hcap').boundingBox()
      expect(box, `caption at ${width}`).not.toBeNull()
      expect(box!.x, `caption left edge at ${width}`).toBeGreaterThanOrEqual(0)
      expect(box!.x + box!.width, `caption right edge at ${width}`).toBeLessThanOrEqual(width)
    }
  })

  test('the heading sets the marked words in italics style (em)', async ({ page }) => {
    await open(page)
    await expect(page.locator('h1 em')).toHaveText('controlled, biosecure')
  })
})

test.describe('Numbers strip', () => {
  test('every figure is added up from the farms', async ({ page }) => {
    await open(page)
    const strip = page.getByRole('region', { name: 'CEMS Poultry in numbers' })
    const text = ((await strip.textContent()) ?? '').replace(/\s+/g, ' ')
    expect(text).toMatch(/5\s*controlled sheds/)
    expect(text).toMatch(/2\s*farms near Peshawar/)
    expect(text).toContain('128,000')
    expect(text).toMatch(/6\s*flocks a year/)
    expect(text).toContain('768,000')
    expect(text).toMatch(/169\s*kW/)
    expect(102000 + 26000).toBe(128000)
  })

  for (const width of [320, 360]) {
    test(`figures wrap safely at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 })
      await open(page)
      const overflowing = await page
        .locator('.facts > li')
        .evaluateAll((els) =>
          els.filter((el) => el.scrollWidth > el.clientWidth + 1).map((el) => el.textContent),
        )
      expect(overflowing).toEqual([])
    })
  }

  test('the wording that carries numbers follows the same totals', async ({ page }) => {
    await open(page)
    await expect(page.getByRole('heading', { name: 'Two farms, five sheds' })).toBeVisible()
    await expect(page.getByText('room for 128,000 birds in each flock')).toBeVisible()
    await expect(page.getByText('Each shed runs six flocks a year.')).toBeVisible()
    await expect(page.getByText('169 kW of solar')).toBeVisible()
  })
})

test.describe('Biosecurity', () => {
  test('wide screens: the diagram is the only control set and says "Layer N of 4"', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 900 })
    await open(page)
    const diagram = page.getByRole('group', { name: 'Biosecurity layers' })
    await expect(diagram.getByRole('button')).toHaveCount(4)
    await expect(page.getByRole('group', { name: 'Choose a layer' })).toBeHidden()
    // Only four controls in the Tab order inside the section (no duplicate pill row).
    const tabbable = await page.locator('#biosecurity button:visible').count()
    expect(tabbable).toBe(4)
    await expect(diagram.getByRole('button').first()).toHaveAccessibleName(/^Layer 1 of 4: /)
    await expect(diagram.getByRole('button').nth(3)).toHaveAccessibleName(/^Layer 4 of 4: /)
    // Layers are nested, so click the ring of layer 3 near its corner, not its middle (layer 4 sits there).
    await diagram
      .getByRole('button')
      .nth(2)
      .click({ position: { x: 24, y: 24 } })
    await expect(diagram.getByRole('button').nth(2)).toHaveAttribute('aria-pressed', 'true')
    await expect(page.locator('#biosecurity .zout .k')).toContainText('Layer 3 of 4 · ')
    await expect(page.locator('#biosecurity .zout li')).toHaveCount(4)
  })

  test('layers nest: later ones sit on top and inside the earlier ones', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 })
    await open(page)
    const boxes = await page.locator('#biosecurity .zones .zn').evaluateAll((els) =>
      els.map((el) => {
        const r = el.getBoundingClientRect()
        return { x: r.x, y: r.y, w: r.width, h: r.height }
      }),
    )
    for (let i = 1; i < boxes.length; i++) {
      expect(boxes[i]!.x).toBeGreaterThan(boxes[i - 1]!.x)
      expect(boxes[i]!.w).toBeLessThan(boxes[i - 1]!.w)
    }
    // The innermost layer is hit when its centre is clicked (it is on top).
    await page.locator('#biosecurity .zones').scrollIntoViewIfNeeded()
    const top = await page.evaluate(() => {
      const els = [...document.querySelectorAll('#biosecurity .zones .zn')]
      const last = els.at(-1) as HTMLElement
      const r = last.getBoundingClientRect()
      return (
        document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)?.closest('.zn') === last
      )
    })
    expect(top).toBe(true)
  })

  test('small screens: the pill row replaces the diagram', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 })
    await open(page)
    await expect(page.getByRole('group', { name: 'Biosecurity layers' })).toBeHidden()
    const pills = page.getByRole('group', { name: 'Choose a layer' }).getByRole('button')
    await expect(pills).toHaveCount(4)
    expect(await page.locator('#biosecurity button:visible').count()).toBe(4)
    await expect(pills.nth(1)).toHaveAccessibleName(/^Layer 2 of 4: /)
    await pills.nth(1).click()
    await expect(page.locator('#biosecurity .zout .k')).toContainText('Layer 2 of 4 · ')
  })

  for (const width of [320, 700, 900, 1100]) {
    test(`no layer label is clipped at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 })
      await open(page)
      const visible = width >= 700 ? '#biosecurity .zn' : '#biosecurity .znav button'
      const clipped = await page.locator(visible).evaluateAll((els) =>
        els
          .filter((el) => (el as HTMLElement).offsetParent !== null)
          .filter((el) => {
            const label = (el.querySelector('.zl') as HTMLElement | null) ?? (el as HTMLElement)
            const outer = el.getBoundingClientRect()
            const inner = label.getBoundingClientRect()
            return (
              label.scrollWidth > label.clientWidth + 1 ||
              inner.right > outer.right + 1 ||
              inner.left < outer.left - 1
            )
          })
          .map((el) => el.textContent),
      )
      expect(clipped).toEqual([])
    })
  }

  test('the "between every flock" steps are numbered', async ({ page }) => {
    await open(page)
    await expect(page.locator('.steps4 li')).toHaveCount(4)
    await expect(page.locator('.steps4 li').first()).toContainText('1. Empty')
    await expect(page.locator('.steps4 li').nth(2)).toContainText('3. Wash and disinfect')
  })
})

test.describe('Farms, cycle and solar', () => {
  test('share bar, timeline, cycle dashes and solar bars are computed', async ({ page }) => {
    await open(page)
    const share = await page
      .locator('.share__bar i')
      .evaluateAll((els) =>
        els.map(
          (el) =>
            Math.round(
              (el.getBoundingClientRect().width /
                (el.parentElement as HTMLElement).getBoundingClientRect().width) *
                1000,
            ) / 10,
        ),
      )
    expect(share).toEqual([79.7, 20.3])
    await expect(page.locator('.share')).toContainText('80%')
    await expect(page.locator('.share')).toContainText('20%')
    const timeline = page.locator('.tl li')
    await expect(timeline).toHaveCount(3)
    await expect(timeline.nth(0)).toContainText('2021')
    await expect(timeline.nth(1)).toContainText('2022')
    await expect(timeline.nth(2)).toContainText('768,000')
    await expect(page.locator('.cyfoot .dots i')).toHaveCount(6)
    await expect(page.locator('.cyc li')).toHaveCount(5)
    const kw = await page.locator('.kw li').evaluateAll((els) =>
      els.map((el) => {
        const bar = el.querySelector('.tr i') as HTMLElement
        const track = el.querySelector('.tr') as HTMLElement
        return Math.round(
          (bar.getBoundingClientRect().width / track.getBoundingClientRect().width) * 100,
        )
      }),
    )
    expect(kw).toEqual([72, 28, 100]) // 121/169, 48/169, total
    await expect(page.locator('.kw li').nth(2)).toContainText('169 kW')
  })

  test('each farm shows its own figures', async ({ page }) => {
    await open(page)
    const farms = page.locator('.farm')
    await expect(farms).toHaveCount(2)
    await expect(farms.nth(0)).toContainText('102,000')
    await expect(farms.nth(0)).toContainText('612,000')
    await expect(farms.nth(1)).toContainText('26,000')
    await expect(farms.nth(1)).toContainText('156,000')
  })

  test('the team cards and the closing band have real links', async ({ page }) => {
    await open(page)
    await expect(page.getByText('About 30 people')).toBeVisible()
    const cta = page.locator('#contact')
    await expect(cta.getByRole('link', { name: /Email/ })).toHaveAttribute('href', /^mailto:/)
    await expect(cta.getByRole('link', { name: /Call/ })).toHaveAttribute('href', /^tel:\+\d+$/)
    await expect(cta.getByRole('link', { name: 'Send an enquiry' })).toHaveAttribute(
      'href',
      '/contact?business=poultry',
    )
  })
})

test.describe('CMS round trip', () => {
  const admin = { email: 'phase6-roundtrip@example.com', password: 'Phase6-roundtrip-1' }

  test('editing a farm changes every figure that depends on it', async ({ page }) => {
    test.setTimeout(120_000)
    await deleteAllUsers()
    await createUser(admin, ['admin'])
    const api = await request.newContext({ baseURL: SITE })
    try {
      const login = await api.post('/api/users/login', { data: admin })
      expect(login.ok()).toBe(true)
      const { token } = (await login.json()) as { token: string }
      const headers = { Authorization: `JWT ${token}` }
      const found = await api.get('/api/farms?where[name][like]=Chamkani&limit=1', { headers })
      const farm = ((await found.json()) as { docs: { id: number; birdsPerFlock: number }[] })
        .docs[0]!
      const original = farm.birdsPerFlock
      try {
        const edit = await api.patch(`/api/farms/${farm.id}`, {
          headers,
          data: { birdsPerFlock: 30000 },
        })
        expect(edit.ok()).toBe(true)
        await expect
          .poll(
            async () => {
              await page.goto(URL)
              return ((await page.locator('.facts').textContent()) ?? '').replace(/\s+/g, ' ')
            },
            { timeout: 30_000 },
          )
          .toContain('132,000')
        const text = ((await page.locator('main, body').first().textContent()) ?? '').replace(
          /\s+/g,
          ' ',
        )
        expect(text).toContain('792,000') // (102,000 + 30,000) x 6
        expect(text).toContain('room for 132,000 birds')
      } finally {
        await api.patch(`/api/farms/${farm.id}`, { headers, data: { birdsPerFlock: original } })
      }
    } finally {
      await api.dispose()
      await deleteAllUsers()
    }
  })
})

test.describe('Accessibility', () => {
  for (const scheme of ['light', 'dark'] as const) {
    for (const width of [1280, 360]) {
      test(`no serious or critical axe issues (${scheme}, ${width}px)`, async ({ browser }) => {
        const context = await browser.newContext({
          colorScheme: scheme,
          viewport: { width, height: 900 },
        })
        const page = await context.newPage()
        await page.goto(URL)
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
