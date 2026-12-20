import { expect, test } from '@playwright/test'

import { UNBUILT_ROUTES } from '../helpers/problems'

// Crawls the links on the pages built so far. Pages that later phases build (UNBUILT_ROUTES) are
// skipped; every other link must resolve, and every in-page anchor must have a target.

const isPending = (path: string) =>
  UNBUILT_ROUTES.some((route) => path === route.replace(/\/$/, '') || path.startsWith(route))

for (const start of [
  '/',
  '/about',
  '/contact',
  '/privacy',
  '/businesses/energy',
  '/businesses/mep',
  '/businesses/om',
  '/businesses/hospitality',
  '/businesses/poultry',
  '/projects',
  '/projects/gabral-kalam-hydropower-plant',
  '/case-studies/solar-power-for-92-schools-and-health-centres',
]) {
  test(`every link on ${start} resolves`, async ({ page, request }) => {
    await page.goto(start)
    const hrefs = [
      ...new Set(
        await page
          .locator('a[href]')
          .evaluateAll((els) => els.map((e) => e.getAttribute('href') ?? '')),
      ),
    ]
    expect(hrefs.length).toBeGreaterThan(10)

    for (const href of hrefs) {
      expect(href, 'no placeholder links').not.toBe('#')
      if (/^(mailto:|tel:)/.test(href)) continue
      if (/^https:\/\//.test(href)) continue // external sites are not crawled
      const url = new URL(href, `http://localhost${start}`)
      if (url.hash && (url.pathname === start || href.startsWith('#'))) {
        await expect(page.locator(`[id="${url.hash.slice(1)}"]`), `anchor ${href}`).toHaveCount(1)
        continue
      }
      if (isPending(url.pathname)) continue
      const response = await request.get(url.pathname)
      expect(response.status(), `${href} on ${start}`).toBeLessThan(400)
      if (url.hash) {
        const html = await response.text()
        expect(html, `anchor ${href}`).toContain(`id="${url.hash.slice(1)}"`)
      }
    }
  })
}
