import { expect, test } from '@playwright/test'

import { PUBLIC_ROUTES } from '../helpers/routes'

// WCAG 2.1.1 / 2.1.2 / 2.4.7 / 2.4.11 / 2.5.8: everything is reachable by keyboard, nothing traps
// focus, a focused control is never hidden behind the sticky header, and targets are big enough.

const MAX_STOPS = 140

for (const path of PUBLIC_ROUTES) {
  test(`${path}: Tab reaches the end without a trap and focus is never covered`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 })
    await page.goto(path)
    await page.waitForLoadState('load')

    const seen: string[] = []
    const covered: string[] = []
    let repeats = 0
    let last = ''
    for (let i = 0; i < MAX_STOPS; i++) {
      await page.keyboard.press('Tab')
      // The page scrolls the focused control into view (smoothly); judge it once it has settled.
      await page.evaluate(
        () =>
          new Promise<void>((resolve) => {
            let last = -1
            let still = 0
            const tick = () => {
              if (window.scrollY === last) still += 1
              else still = 0
              last = window.scrollY
              if (still >= 3) resolve()
              else requestAnimationFrame(tick)
            }
            requestAnimationFrame(tick)
          }),
      )
      const info = await page.evaluate(() => {
        const el = document.activeElement as HTMLElement | null
        if (!el || el === document.body) return { id: 'body', covered: false, visible: true }
        const r = el.getBoundingClientRect()
        const style = getComputedStyle(el)
        const visible = r.width > 0 && r.height > 0 && style.visibility !== 'hidden'
        // Focus must be visible and not under another element (the sticky header, a banner).
        const x = Math.min(Math.max(r.left + r.width / 2, 0), innerWidth - 1)
        const y = Math.min(Math.max(r.top + Math.min(r.height / 2, 12), 0), innerHeight - 1)
        const top = document.elementFromPoint(x, y)
        const isCovered = visible && top !== null && !el.contains(top) && !top.contains(el)
        const label =
          el.getAttribute('aria-label') || el.textContent?.trim().slice(0, 40) || el.tagName
        const w = window as unknown as { __kb?: number }
        const stamped = el as unknown as { __kbId?: number }
        if (stamped.__kbId === undefined) stamped.__kbId = w.__kb = (w.__kb ?? 0) + 1
        return {
          id: `#${stamped.__kbId} ${el.tagName}:${label}`,
          covered: isCovered,
          visible,
          label,
        }
      })
      if (info.id === 'body') break
      if (info.id === last) repeats += 1
      else repeats = 0
      // A date field has three internal stops (day, month, year), so a few repeats are normal.
      expect(repeats, `keyboard trap near ${info.id}`).toBeLessThan(8)
      last = info.id
      seen.push(info.id)
      if (info.covered) covered.push(info.id)
    }
    expect(seen.length).toBeGreaterThan(5)
    expect(covered, 'focused controls hidden behind other content').toEqual([])
  })

  test(`${path}: interactive targets are at least 24 by 24 px`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto(path)
    await page.waitForLoadState('load')
    // Maps and charts size themselves once the page is hydrated.
    await page.waitForTimeout(800)
    const small = await page.evaluate(() => {
      const out: string[] = []
      const nodes = document.querySelectorAll<HTMLElement>(
        'button, input:not([type=hidden]):not([type=radio]):not([type=checkbox]), select, textarea, [role=tab], [role=button], summary',
      )
      for (const el of nodes) {
        const r = el.getBoundingClientRect()
        const style = getComputedStyle(el)
        if (r.width === 0 || r.height === 0 || style.visibility === 'hidden') continue
        if (el.closest('[hidden], [inert], [aria-hidden=true]')) continue
        if (r.width < 24 || r.height < 24) {
          out.push(
            `${el.tagName.toLowerCase()} "${(el.textContent ?? '').trim().slice(0, 30)}" ${Math.round(r.width)}x${Math.round(r.height)}`,
          )
        }
      }
      return out
    })
    expect(small).toEqual([])
  })
}

test('the skip link is the first stop and moves focus to the main content', async ({ page }) => {
  await page.goto('/about')
  await page.keyboard.press('Tab')
  const skip = page.getByRole('link', { name: /skip to main content/i })
  await expect(skip).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.locator('main')).toBeFocused()
})

test('anchor targets are not hidden behind the sticky header', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 })
  await page.goto('/about')
  const header = await page.locator('header').first().boundingBox()
  const link = page.locator('a[href^="#"]:not([href="#"]):not(.skip-link)').first()
  if ((await link.count()) === 0) return
  const hash = await link.getAttribute('href')
  await link.click()
  await page.waitForTimeout(600)
  const target = page.locator(hash ?? 'main').first()
  const box = await target.boundingBox()
  expect(box?.y ?? 0).toBeGreaterThanOrEqual((header?.height ?? 0) - 2)
})
