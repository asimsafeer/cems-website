import { expect, test } from '@playwright/test'

// The pages are rendered on the server, so they must be readable before any script runs (and
// without scripts at all). A stylesheet rule once hid the whole page until a script set the theme.

test.describe('Pages are visible without JavaScript', () => {
  test.use({ javaScriptEnabled: false })
  for (const path of [
    '/',
    '/about',
    '/contact',
    '/privacy',
    '/businesses/energy',
    '/businesses/hospitality',
    '/businesses/poultry',
    '/projects',
    '/projects/gabral-kalam-hydropower-plant',
    '/case-studies/solar-power-for-92-schools-and-health-centres',
  ]) {
    test(path, async ({ page }) => {
      await page.goto(path)
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
      const opacity = await page.evaluate(() => getComputedStyle(document.documentElement).opacity)
      expect(opacity).toBe('1')
    })
  }
})
