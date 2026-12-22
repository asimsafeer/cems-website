import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

import { MISSING_ROUTE, PUBLIC_ROUTES } from '../helpers/routes'

// axe-core over every public template in light and dark: zero serious or critical issues.
for (const colorScheme of ['light', 'dark'] as const) {
  for (const path of [...PUBLIC_ROUTES, MISSING_ROUTE]) {
    test(`axe: ${path} (${colorScheme})`, async ({ browser }) => {
      const context = await browser.newContext({
        colorScheme,
        viewport: { width: 1280, height: 900 },
      })
      const page = await context.newPage()
      await page.goto(path)
      await page.waitForLoadState('load')
      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
        .analyze()
      const blocking = results.violations.filter(
        (v) => v.impact === 'serious' || v.impact === 'critical',
      )
      expect(
        blocking.map(
          (v) =>
            `${v.id} (${v.impact}): ${v.nodes
              .slice(0, 3)
              .map((n) => n.target.join(' '))
              .join(' | ')}`,
        ),
      ).toEqual([])
      await context.close()
    })
  }
}
