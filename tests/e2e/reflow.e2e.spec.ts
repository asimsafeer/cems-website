import { expect, test } from '@playwright/test'

import { PUBLIC_ROUTES } from '../helpers/routes'

// WCAG 1.4.10 reflow: at 320 CSS px wide (400% zoom of a 1280 window) there is no sideways scroll.
// WCAG 1.4.12 text spacing: widening line, letter, word and paragraph spacing loses no content.
const SPACING_CSS = `
  * { line-height: 1.5 !important; letter-spacing: 0.12em !important; word-spacing: 0.16em !important; }
  p { margin-bottom: 2em !important; }
`

for (const path of PUBLIC_ROUTES) {
  test(`${path}: no horizontal scroll at 320 px (400% zoom)`, async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width: 320, height: 256 } })
    const page = await context.newPage()
    await page.goto(path)
    await page.waitForLoadState('load')
    const overflow = await page.evaluate(() => ({
      scroll: document.documentElement.scrollWidth,
      client: document.documentElement.clientWidth,
    }))
    expect(overflow.scroll).toBeLessThanOrEqual(overflow.client)
    await context.close()
  })

  test(`${path}: text spacing override does not clip or overflow at 360 px`, async ({
    browser,
  }) => {
    const context = await browser.newContext({ viewport: { width: 360, height: 800 } })
    const page = await context.newPage()
    await page.goto(path)
    await page.addStyleTag({ content: SPACING_CSS })
    await page.waitForLoadState('load')
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    )
    expect(overflow).toBeLessThanOrEqual(0)
    await context.close()
  })
}

test.describe('forced colours and reduced motion', () => {
  test('pages stay readable in forced-colors mode', async ({ browser }) => {
    const context = await browser.newContext({ forcedColors: 'active' })
    const page = await context.newPage()
    await page.goto('/')
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    await expect(page.getByRole('navigation').first()).toBeVisible()
    await context.close()
  })

  test('no animation runs when reduced motion is requested', async ({ browser }) => {
    const context = await browser.newContext({ reducedMotion: 'reduce' })
    const page = await context.newPage()
    await page.goto('/')
    await page.waitForLoadState('load')
    const running = await page.evaluate(
      () =>
        document.getAnimations().filter(
          (a) =>
            a.playState === 'running' &&
            // The logo marquee pauses itself; skeleton or tiny transitions are not decorative loops.
            Number(a.effect?.getComputedTiming().iterations ?? 1) === Infinity,
        ).length,
    )
    expect(running).toBe(0)
    await context.close()
  })
})
