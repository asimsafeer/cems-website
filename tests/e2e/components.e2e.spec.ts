import { expect, test } from '@playwright/test'

import { watchProblems } from '../helpers/problems'

const LAB = '/_components'

test.describe('Tabs', () => {
  test('arrow keys, Home and End move and select; aria wiring is correct', async ({ page }) => {
    await page.goto(LAB)
    const tabs = page.getByTestId('tabs-many')
    const list = tabs.getByRole('tablist')
    const first = tabs.getByRole('tab', { name: 'Alpha' })
    await first.focus()
    await expect(first).toHaveAttribute('aria-selected', 'true')
    await page.keyboard.press('ArrowRight')
    await expect(tabs.getByRole('tab', { name: 'Beta' })).toBeFocused()
    await expect(tabs.getByRole('tab', { name: 'Beta' })).toHaveAttribute('aria-selected', 'true')
    await expect(tabs.getByRole('tabpanel')).toContainText('Beta panel')
    await page.keyboard.press('End')
    await expect(tabs.getByRole('tab', { name: 'Delta' })).toHaveAttribute('aria-selected', 'true')
    await page.keyboard.press('ArrowRight')
    await expect(first).toHaveAttribute('aria-selected', 'true')
    await page.keyboard.press('Home')
    await expect(first).toBeFocused()
    // Roving tabindex: only the selected tab is in the tab order.
    await expect(tabs.locator('[role=tab][tabindex="0"]')).toHaveCount(1)
    await expect(list).toHaveAttribute('aria-orientation', 'horizontal')
    const controls = await first.getAttribute('aria-controls')
    await expect(page.locator(`#${controls}`)).toHaveAttribute('role', 'tabpanel')
  })

  test('manual activation and vertical orientation', async ({ page }) => {
    await page.goto(LAB)
    const tabs = page.getByTestId('tabs-vertical')
    await expect(tabs.getByRole('tablist')).toHaveAttribute('aria-orientation', 'vertical')
    await tabs.getByRole('tab', { name: 'First' }).focus()
    await page.keyboard.press('ArrowDown')
    await expect(tabs.getByRole('tab', { name: 'Second' })).toBeFocused()
    await expect(tabs.getByRole('tab', { name: 'First' })).toHaveAttribute('aria-selected', 'true')
    await page.keyboard.press('Enter')
    await expect(tabs.getByRole('tab', { name: 'Second' })).toHaveAttribute('aria-selected', 'true')
  })

  test('empty and single-tab states', async ({ page }) => {
    await page.goto(LAB)
    await expect(page.getByTestId('tabs-empty')).toContainText('Nothing to show yet.')
    await expect(page.getByTestId('tabs-one').getByRole('tab')).toHaveCount(1)
  })
})

test.describe('Dialog and lightbox', () => {
  test('opens as a modal, shows position, navigates, closes on Escape and returns focus', async ({
    page,
  }) => {
    await page.goto(LAB)
    const trigger = page.getByTestId('open-lightbox')
    await trigger.click()
    const dialog = page.getByRole('dialog', { name: 'Image viewer' })
    await expect(dialog).toBeVisible()
    await expect(dialog).toContainText('1 of 3')
    await expect(dialog.getByRole('button', { name: 'Previous image' })).toBeDisabled()

    await page.keyboard.press('ArrowRight')
    await expect(dialog).toContainText('2 of 3')
    await page.keyboard.press('ArrowRight')
    await expect(dialog).toContainText('3 of 3')
    await expect(dialog.getByRole('button', { name: 'Next image' })).toBeDisabled()
    await page.keyboard.press('ArrowLeft')
    await expect(dialog).toContainText('2 of 3')

    // Focus is trapped in the modal and the page behind is inert.
    for (let i = 0; i < 8; i++) {
      await page.keyboard.press('Tab')
      // Native modal dialogs keep Tab inside; the browser may also move it to its own UI (body), never to the page behind.
      expect(
        await page.evaluate(() => {
          const active = document.activeElement
          return active === document.body || Boolean(active?.closest('dialog'))
        }),
      ).toBe(true)
    }
    expect(await page.evaluate(() => getComputedStyle(document.body).overflow)).toBe('hidden')

    await page.keyboard.press('Escape')
    await expect(dialog).toBeHidden()
    await expect(trigger).toBeFocused()
    expect(await page.evaluate(() => getComputedStyle(document.body).overflow)).not.toBe('hidden')
  })

  test('closes on backdrop click and with the close button', async ({ page }) => {
    await page.goto(LAB)
    await page.getByTestId('open-lightbox').click()
    const dialog = page.getByRole('dialog', { name: 'Image viewer' })
    await page.mouse.click(5, 400)
    await expect(dialog).toBeHidden()

    await page.getByTestId('open-lightbox').click()
    await page.getByRole('button', { name: 'Close' }).click()
    await expect(dialog).toBeHidden()
  })

  test('a single image disables both arrows', async ({ page }) => {
    await page.goto(LAB)
    await page.getByTestId('open-lightbox-one').click()
    const dialog = page.getByRole('dialog', { name: 'Image viewer' })
    await expect(dialog.getByRole('button', { name: 'Previous image' })).toBeDisabled()
    await expect(dialog.getByRole('button', { name: 'Next image' })).toBeDisabled()
    await expect(dialog).not.toContainText('of 1')
  })
})

test.describe('Carousel', () => {
  test('previous is disabled at the start, next at the end, and keys work', async ({ page }) => {
    await page.goto(LAB)
    const carousel = page.getByTestId('carousel-many').getByRole('region', { name: 'Many slides' })
    await expect(carousel).toHaveAttribute('aria-roledescription', 'carousel')
    const prev = carousel.getByRole('button', { name: 'Previous slide' })
    const next = carousel.getByRole('button', { name: 'Next slide' })
    await expect(prev).toBeDisabled()
    await expect(next).toBeEnabled()
    await next.click()
    await expect(prev).toBeEnabled({ timeout: 5000 })

    await carousel.getByRole('group', { name: 'Many slides slides' }).focus()
    await page.keyboard.press('ArrowRight')
    await page.keyboard.press('ArrowLeft')
    for (let i = 0; i < 8; i++) {
      if (await next.isDisabled()) break
      await next.click()
      await page.waitForTimeout(350)
    }
    await expect(next).toBeDisabled()
  })

  test('autoplay has a visible pause control that toggles', async ({ page }) => {
    await page.goto(LAB)
    const carousel = page.getByTestId('carousel-many')
    const pause = carousel.getByRole('button', { name: 'Pause automatic slides' })
    await expect(pause).toBeVisible()
    await pause.click()
    await expect(carousel.getByRole('button', { name: 'Play automatic slides' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
  })

  test('slide changes are not announced: no live region inside the carousel', async ({ page }) => {
    await page.goto(LAB)
    await expect(page.getByTestId('carousel-many').locator('[aria-live]')).toHaveCount(0)
  })

  test('empty and single states have no controls', async ({ page }) => {
    await page.goto(LAB)
    await expect(page.getByTestId('carousel-empty')).toContainText('Nothing to show yet.')
    await expect(page.getByTestId('carousel-one').getByRole('button')).toHaveCount(0)
  })

  test.describe('reduced motion', () => {
    test.use({ reducedMotion: 'reduce' })
    test('autoplay is off and there is no pause control', async ({ page }) => {
      await page.goto(LAB)
      const carousel = page.getByTestId('carousel-many')
      await expect(carousel.getByRole('button', { name: /automatic slides/ })).toBeHidden()
      const before = await carousel.locator('.carousel__track').evaluate((el) => el.scrollLeft)
      await page.waitForTimeout(7000)
      expect(await carousel.locator('.carousel__track').evaluate((el) => el.scrollLeft)).toBe(
        before,
      )
    })
  })
})

test.describe('Counter', () => {
  const expected = ['5.2', '300', '345,000', '86.5', '0', 'Not a number', '300M+']

  test('shows the final values with JavaScript disabled', async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false })
    const page = await context.newPage()
    await page.goto(LAB)
    const text = await page.getByTestId('counters').innerText()
    for (const value of expected) expect(text).toContain(value)
    expect(text).not.toContain('NaN')
    await context.close()
  })

  test('shows the final values under reduced motion', async ({ browser }) => {
    const context = await browser.newContext({ reducedMotion: 'reduce' })
    const page = await context.newPage()
    await page.goto(LAB)
    await page.getByTestId('counters').scrollIntoViewIfNeeded()
    await page.waitForTimeout(500)
    const text = await page.getByTestId('counters').innerText()
    for (const value of expected) expect(text).toContain(value)
    await context.close()
  })

  test('counts up once to the exact final value and never shows NaN', async ({ page }) => {
    await page.goto(LAB)
    const grid = page.getByTestId('counters')
    await grid.scrollIntoViewIfNeeded()
    await page.waitForTimeout(2500)
    const visible = await grid.locator('[aria-hidden="true"]').allInnerTexts()
    for (const value of expected) expect(visible.join('|')).toContain(value)
    expect(visible.join('|')).not.toMatch(/NaN|Infinity/)
  })
})

test.describe('Marquee', () => {
  test('duplicates are aria-hidden and a pause control works', async ({ page }) => {
    await page.goto(LAB)
    const marquee = page
      .getByTestId('marquee-many')
      .getByRole('group', { name: 'Our business areas' })
    const sets = marquee.locator('.marquee__set')
    await expect(sets).toHaveCount(4) // two rows, two copies each
    await expect(marquee.locator('.marquee__set[aria-hidden="true"]')).toHaveCount(2)
    // Screen readers meet each name exactly once.
    const readable = await marquee
      .locator('.marquee__item')
      .evaluateAll(
        (els) =>
          els.filter((el) => el.textContent === 'Energy' && !el.closest('[aria-hidden="true"]'))
            .length,
      )
    expect(readable).toBe(1)
    // Short rows are repeated (hidden) so the loop never shows a gap.
    expect(await marquee.getByText('Energy', { exact: true }).count()).toBeGreaterThan(2)
    await expect(marquee.getByRole('group').getByText('Energy')).toHaveCount(0)

    const pause = marquee.getByRole('button', { name: 'Pause scrolling logos' })
    await pause.click()
    await expect(marquee).toHaveAttribute('data-paused', 'true')
    await expect(marquee.getByRole('button', { name: 'Play scrolling logos' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
  })

  test('pauses while off-screen', async ({ page }) => {
    await page.goto(LAB)
    const marquee = page
      .getByTestId('marquee-many')
      .getByRole('group', { name: 'Our business areas' })
    await marquee.scrollIntoViewIfNeeded()
    await expect(marquee).toHaveAttribute('data-paused', 'false')
    await page.evaluate(() => window.scrollTo(0, 0))
    await expect(marquee).toHaveAttribute('data-paused', 'true')
  })

  test('empty state', async ({ page }) => {
    await page.goto(LAB)
    await expect(page.getByTestId('marquee-empty')).toContainText('Nothing to show yet.')
  })

  test.describe('reduced motion', () => {
    test.use({ reducedMotion: 'reduce' })
    test('shows one static wrapped set with no animation and no pause button', async ({ page }) => {
      await page.goto(LAB)
      const marquee = page.getByTestId('marquee-many')
      await expect(marquee.locator('.marquee__set[aria-hidden="true"]').first()).toBeHidden()
      await expect(marquee.getByRole('button')).toBeHidden()
      const animation = await marquee
        .locator('.marquee__lane')
        .first()
        .evaluate((el) => getComputedStyle(el).animationName)
      expect(animation).toBe('none')
    })
  })
})

test.describe('Accordion, charts, reveal', () => {
  test('accordion opens with the keyboard', async ({ page }) => {
    await page.goto(LAB)
    const summary = page.locator('.accordion summary').first()
    await summary.focus()
    await page.keyboard.press('Enter')
    await expect(page.locator('.accordion details').first()).toHaveAttribute('open', '')
  })

  test('bar chart with all zeros draws empty bars with no NaN', async ({ page }) => {
    await page.goto(LAB)
    const zero = page.getByTestId('bars-zero')
    expect(await zero.innerText()).not.toMatch(/NaN|Infinity/)
    const widths = await zero
      .locator('.bars__fill')
      .evaluateAll((els) => els.map((el) => (el as HTMLElement).style.width))
    expect(widths).toEqual(['0%', '0%'])
    await expect(page.getByTestId('bars-empty')).toContainText('No data yet.')
  })

  test('reveal content is visible without JavaScript', async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false })
    const page = await context.newPage()
    await page.goto(LAB)
    await expect(page.getByText('Reveal: this paragraph fades in once')).toBeVisible()
    await context.close()
  })
})

test.describe('Layout and stability', () => {
  for (const width of [320, 360, 768, 1280, 1920]) {
    test(`no horizontal scroll or clipping at ${width}px, light and dark`, async ({ browser }) => {
      for (const colorScheme of ['light', 'dark'] as const) {
        const context = await browser.newContext({ viewport: { width, height: 900 }, colorScheme })
        const page = await context.newPage()
        await page.goto(LAB)
        await page.waitForTimeout(500)
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
        )
        expect(overflow, `${width}px ${colorScheme}`).toBeLessThanOrEqual(0)
        await context.close()
      }
    })
  }

  test('right-to-left direction does not break the layout', async ({ page }) => {
    await page.goto(LAB)
    await page.evaluate(() => document.documentElement.setAttribute('dir', 'rtl'))
    await page.waitForTimeout(300)
    const overflow = await page.evaluate(() =>
      Math.abs(document.documentElement.scrollWidth - document.documentElement.clientWidth),
    )
    expect(overflow).toBeLessThanOrEqual(1)
  })

  test('cumulative layout shift is 0', async ({ page }) => {
    await page.addInitScript(() => {
      const w = window as unknown as { __cls: number; __shifts: string[] }
      w.__cls = 0
      w.__shifts = []
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries() as unknown as {
          value: number
          hadRecentInput: boolean
          startTime: number
          sources?: { node?: Element }[]
        }[]) {
          if (entry.hadRecentInput) continue
          w.__cls += entry.value
          w.__shifts.push(
            `${entry.value.toFixed(4)} at ${Math.round(entry.startTime)}ms: ` +
              (entry.sources ?? [])
                .map((s) => `${s.node?.nodeName}.${(s.node as HTMLElement | undefined)?.className}`)
                .join(', '),
          )
        }
      }).observe({ type: 'layout-shift', buffered: true })
    })
    await page.goto(LAB)
    await page.waitForLoadState('load')
    await page.mouse.wheel(0, 3000)
    await page.waitForTimeout(2500)
    const result = await page.evaluate(() => {
      const w = window as unknown as { __cls: number; __shifts: string[] }
      return { cls: w.__cls, shifts: w.__shifts }
    })
    expect(result.shifts).toEqual([])
    expect(result.cls).toBe(0)
  })

  test('images carry explicit dimensions', async ({ page }) => {
    await page.goto(LAB)
    const missing = await page
      .locator('img')
      .evaluateAll(
        (imgs) =>
          imgs.filter((img) => !img.getAttribute('width') || !img.getAttribute('height')).length,
      )
    expect(missing).toBe(0)
  })
})

test('every interactive component renders with no console problems', async ({ page }) => {
  const watched = watchProblems(page)
  await page.goto(LAB)
  await page.getByTestId('open-lightbox').click()
  await page.keyboard.press('Escape')
  await page.waitForTimeout(1000)
  expect(watched.problems).toEqual([])
})
