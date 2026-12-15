import { expect, test } from '@playwright/test'

const viewports = [360, 768, 1280, 1920]

for (const width of viewports) {
  test(`hello page is clean at ${width}px`, async ({ page }) => {
    const problems: string[] = []
    page.on('console', (message) => {
      if (['error', 'warning'].includes(message.type()))
        problems.push(`console ${message.type()}: ${message.text()}`)
    })
    page.on('pageerror', (error) => problems.push(`pageerror: ${error.message}`))
    page.on('requestfailed', (request) => problems.push(`request failed: ${request.url()}`))
    page.on('response', (response) => {
      if (response.status() >= 400) problems.push(`HTTP ${response.status()}: ${response.url()}`)
    })

    await page.setViewportSize({ width, height: 800 })
    await page.goto('/')
    await expect(page.getByRole('img', { name: 'CEMS' })).toBeVisible()
    await expect(page.getByText(/Preview build/)).toBeVisible()

    // Brand font is applied from next/font, and nothing overflows horizontally.
    const font = await page.evaluate(() => getComputedStyle(document.body).fontFamily)
    expect(font).toContain('Archivo')
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    )
    expect(overflow).toBe(0)

    await page.waitForLoadState('networkidle')
    expect(problems).toEqual([])
  })
}
