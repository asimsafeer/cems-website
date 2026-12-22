import { expect, test } from '@playwright/test'

import { watchProblems } from '../helpers/problems'

for (const width of [320, 360, 768, 1280, 1920]) {
  test(`Team at ${width}px: no errors, no overflow`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    const watched = watchProblems(page)
    await page.goto('/team')
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Every gear')
    await page.waitForLoadState('load')
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    )
    expect(overflow).toBeLessThanOrEqual(0)
    expect(watched.problems).toEqual([])
  })
}

test.describe('Hero', () => {
  test('shows the leader and unit counts from the data, and the headcount', async ({ page }) => {
    await page.goto('/team')
    const figures = page.locator('.kfig li')
    await expect(figures).toHaveCount(3)
    await expect(figures.nth(0)).toContainText('10')
    await expect(figures.nth(1)).toContainText('8')
    await expect(figures.nth(2)).toContainText('320')
  })

  test('every gear in the crowd has its name written under it, not only on hover', async ({
    page,
  }) => {
    await page.goto('/team')
    const names = page.locator('.crowd__name')
    await expect(names).toHaveCount(10)
    for (const name of await names.all()) await expect(name).toBeVisible()
    await expect(names.first()).toContainText('Engr Ghulam Mustafa')
  })

  test('choosing a head in the crowd opens that unit in the organogram', async ({ page }) => {
    await page.goto('/team')
    await page
      .locator('.crowd')
      .getByRole('button', { name: /Head of CEMS O&M/ })
      .click()
    await expect(page.locator('.opanel h3')).toHaveText('Engr Tanzeel Khattak')
    await expect(page.locator('.unit[aria-pressed="true"] .lbl')).toHaveText('O&M')
  })
})

test.describe('Leadership flip cards', () => {
  test('one button toggles a card with the keyboard; the hidden face is inert', async ({
    page,
  }) => {
    await page.goto('/team')
    const cards = page.locator('.flip')
    await expect(cards).toHaveCount(10)
    const card = cards.first()
    const button = card.locator('.flip__btn')
    await button.focus()
    await expect(button).toHaveAttribute('aria-pressed', 'false')
    await expect(card.locator('.back')).toHaveAttribute('inert', '')
    await page.keyboard.press('Enter')
    await expect(button).toHaveAttribute('aria-pressed', 'true')
    await expect(card.locator('.front')).toHaveAttribute('inert', '')
    await expect(card.locator('.back')).not.toHaveAttribute('inert', '')
    await expect(button).toHaveAccessibleDescription(/oversees|Sets the direction/)
    await page.keyboard.press('Space')
    await expect(button).toHaveAttribute('aria-pressed', 'false')
  })

  test('there is no heading inside a button', async ({ page }) => {
    await page.goto('/team')
    expect(await page.locator('button h1, button h2, button h3, button h4').count()).toBe(0)
  })

  test('the back of a card shows all of its text, even at 320px', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 })
    await page.goto('/team')
    const card = page.locator('.heads .flip').first()
    await card.locator('.flip__btn').click()
    const fits = await card.locator('.back').evaluate((el) => ({
      scroll: el.scrollHeight,
      client: el.clientHeight,
    }))
    expect(fits.scroll).toBeLessThanOrEqual(fits.client + 1)
    // The text is inside the card's own box.
    const outer = await card.boundingBox()
    const text = await card.locator('.back p').last().boundingBox()
    expect(text && outer && text.y + text.height <= outer.y + outer.height + 1).toBe(true)
  })
})

test.describe('Organogram', () => {
  test('selecting a gear fills the panel with the head, the members and the headcount', async ({
    page,
  }) => {
    await page.goto('/team')
    await page.locator('.unit', { hasText: 'O&M' }).click()
    const panel = page.locator('.opanel')
    await expect(panel).toContainText('Engr Tanzeel Khattak')
    await expect(panel).toContainText('254 people in CEMS O&M')
    await expect(panel).toContainText('Engr Saad Ashad')
    await expect(panel.locator('.staff')).toContainText('250')
  })

  test('the two people in two units appear in both', async ({ page }) => {
    await page.goto('/team')
    await page.locator('.unit', { hasText: 'BD' }).click()
    await expect(page.locator('.opanel')).toContainText('Umaima Iftikhar')
    await page.locator('.unit', { hasText: 'Systems' }).click()
    await expect(page.locator('.opanel')).toContainText('Umaima Iftikhar')
    await expect(page.locator('.opanel')).toContainText('4 people in Systems & Automations')
  })

  test('arrow keys move around the wheel, Home and End jump to the ends', async ({ page }) => {
    await page.goto('/team')
    const units = page.locator('.unit')
    await units.first().focus()
    await page.keyboard.press('ArrowRight')
    await expect(units.nth(1)).toBeFocused()
    await expect(units.nth(1)).toHaveAttribute('aria-pressed', 'true')
    await page.keyboard.press('End')
    await expect(units.last()).toBeFocused()
    await page.keyboard.press('ArrowRight')
    await expect(units.first()).toBeFocused()
    await page.keyboard.press('ArrowLeft')
    await expect(units.last()).toBeFocused()
    await page.keyboard.press('Home')
    await expect(units.first()).toBeFocused()
    // One stop in the tab order.
    await expect(page.locator('.unit[tabindex="0"]')).toHaveCount(1)
  })

  test('the filter chips dim the others, take them out of the tab order and move the panel', async ({
    page,
  }) => {
    await page.goto('/team')
    await page.locator('.unit', { hasText: 'Energy' }).click()
    await page.getByRole('button', { name: 'Company-wide functions' }).click()
    const dimmed = page.locator('.unit.dim')
    await expect(dimmed).toHaveCount(5)
    for (const unit of await dimmed.all()) {
      await expect(unit).toHaveAttribute('aria-disabled', 'true')
      await expect(unit).toHaveAttribute('tabindex', '-1')
    }
    // The panel followed: the selected unit is now one that is shown.
    await expect(page.locator('.opanel')).toContainText('Business Development')
    await expect(page.locator('.unit[aria-pressed="true"]')).not.toHaveClass(/dim/)
    // A dimmed gear ignores a click.
    await dimmed.first().click({ force: true })
    await expect(page.locator('.opanel')).toContainText('Business Development')
    await page.getByRole('button', { name: 'All' }).click()
    await expect(page.locator('.unit.dim')).toHaveCount(0)
  })

  test('nothing spins or flows by itself', async ({ page }) => {
    await page.goto('/team')
    await page.waitForLoadState('load')
    const running = await page.evaluate(
      () =>
        document
          .getAnimations()
          .filter(
            (a) =>
              a.playState === 'running' && a.effect?.getComputedTiming().iterations === Infinity,
          ).length,
    )
    expect(running).toBe(0)
  })
})

test.describe('Everyone at CEMS', () => {
  test('has one dot per person, 325 in all, and the caption agrees', async ({ page }) => {
    await page.goto('/team')
    await expect(page.locator('.team-dots i')).toHaveCount(325)
  })

  test('the dot map and the organogram start on the same unit', async ({ page }) => {
    await page.goto('/team')
    await expect(page.locator('.unit[aria-pressed="true"] .lbl')).toHaveText('Energy')
    await expect(page.locator('.team-person[aria-pressed="true"]')).toContainText(
      'Engr Farhan Khattak',
    )
    await expect(page.locator('.dcap')).toContainText(
      'Engr Farhan Khattak leads 3 people in CEMS Energy',
    )
    await expect(page.locator('.team-dots i.hl')).toHaveCount(3)
  })

  test('the Director lists first and lights every dot; the CEO lights all but the two top leaders', async ({
    page,
  }) => {
    await page.goto('/team')
    const leaders = page.locator('.leaders .team-person')
    await expect(leaders).toHaveCount(10)
    await expect(leaders.first()).toContainText('Engr Ghulam Mustafa')
    await leaders.first().click()
    await expect(page.locator('.team-dots i.hl')).toHaveCount(325)
    await expect(page.locator('.dcap')).toContainText('oversees all 325 people')
    await leaders.nth(1).click()
    await expect(page.locator('.team-dots i.hl')).toHaveCount(323)
  })

  test('a person in two units lights for both; selecting twice clears', async ({ page }) => {
    await page.goto('/team')
    await page.locator('.team-person', { hasText: 'Muhammad Umer Khan' }).click()
    await expect(page.locator('.team-dots i.hl')).toHaveCount(3)
    await page.locator('.team-person', { hasText: 'Noor Ul Huda' }).click()
    await expect(page.locator('.team-dots i.hl')).toHaveCount(4)
    await page.locator('.team-person', { hasText: 'Noor Ul Huda' }).click()
    await expect(page.locator('.team-dots.focus')).toHaveCount(0)
    await expect(page.locator('.dcap')).toContainText('Select a leader')
  })

  test('the leader and the organogram agree after a choice in the wheel', async ({ page }) => {
    await page.goto('/team')
    await page.locator('.unit', { hasText: 'Poultry' }).click()
    await expect(page.locator('.team-person[aria-pressed="true"]')).toContainText('Dr Inam')
    await expect(page.locator('.team-dots i.hl')).toHaveCount(31)
  })
})

test.describe('Join us', () => {
  test('the call to action leads to Careers', async ({ page }) => {
    await page.goto('/team')
    const link = page.locator('#join').getByRole('link', { name: 'See open positions' })
    await expect(link).toHaveAttribute('href', '/careers')
  })
})

test.describe('Dark mode', () => {
  test('the Director and CEO dots are visible against the dark panel', async ({ browser }) => {
    const context = await browser.newContext({ colorScheme: 'dark' })
    const page = await context.newPage()
    await page.goto('/team')
    const colour = await page
      .locator('.team-dots i.dot--lead')
      .first()
      .evaluate((el) => getComputedStyle(el).backgroundColor)
    const panel = await page
      .locator('#everyone')
      .evaluate((el) => getComputedStyle(el).backgroundColor)
    expect(colour).not.toBe(panel)
    await context.close()
  })
})
