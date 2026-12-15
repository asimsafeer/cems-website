import { expect, test } from '@playwright/test'

import { createUser, deleteAllUsers } from '../helpers/db'
import { watchProblems } from '../helpers/problems'

const LAB = '/_components'

test.describe('Skip link and landmarks', () => {
  test('the skip link is the first tab stop and moves focus to main', async ({ page }) => {
    await page.goto(LAB)
    await page.keyboard.press('Tab')
    const skip = page.getByRole('link', { name: 'Skip to main content' })
    await expect(skip).toBeFocused()
    await expect(skip).toBeVisible()
    await page.keyboard.press('Enter')
    await expect(page).toHaveURL(/#main$/)
    await expect(page.locator('main#main')).toBeFocused()
  })

  test('has one main, a labelled navigation, and a footer', async ({ page }) => {
    await page.goto(LAB)
    await expect(page.locator('main')).toHaveCount(1)
    await expect(page.getByRole('navigation', { name: 'Main' })).toBeVisible()
    await expect(page.getByRole('contentinfo')).toBeVisible()
  })

  test('the footer year is the current year', async ({ page }) => {
    await page.goto(LAB)
    await expect(page.getByRole('contentinfo')).toContainText(
      `© ${new Date().getFullYear()} Creative Engineering & Management Services (CEMS). All rights reserved.`,
    )
  })
})

test.describe('Businesses dropdown (desktop)', () => {
  test.use({ viewport: { width: 1280, height: 800 } })

  test('click opens, lists five businesses, Escape closes and returns focus', async ({ page }) => {
    await page.goto(LAB)
    const button = page.getByRole('button', { name: 'Businesses' })
    await expect(button).toHaveAttribute('aria-expanded', 'false')
    await button.click()
    await expect(button).toHaveAttribute('aria-expanded', 'true')
    const menu = page.locator('.nav__dd-menu')
    await expect(menu.getByRole('link')).toHaveCount(5)
    await expect(menu).toContainText('Solar, energy efficiency, hydropower')
    await expect(menu).toContainText('Operation and maintenance of critical infrastructure')
    await expect(menu).not.toContainText('BRT')

    await page.keyboard.press('ArrowDown')
    await expect(menu.getByRole('link').first()).toBeFocused()
    await page.keyboard.press('ArrowDown')
    await expect(menu.getByRole('link').nth(1)).toBeFocused()
    await page.keyboard.press('End')
    await expect(menu.getByRole('link').last()).toBeFocused()
    await page.keyboard.press('Home')
    await expect(menu.getByRole('link').first()).toBeFocused()
    await page.keyboard.press('ArrowUp')
    await expect(button).toBeFocused()

    await page.keyboard.press('ArrowDown')
    await page.keyboard.press('Escape')
    await expect(button).toHaveAttribute('aria-expanded', 'false')
    await expect(button).toBeFocused()
  })

  test('ArrowDown on the button opens the menu', async ({ page }) => {
    await page.goto(LAB)
    const button = page.getByRole('button', { name: 'Businesses' })
    await button.focus()
    await page.keyboard.press('ArrowDown')
    await expect(button).toHaveAttribute('aria-expanded', 'true')
    await expect(page.locator('.nav__dd-menu').getByRole('link').first()).toBeFocused()
  })

  test('opens on hover and closes when the pointer leaves', async ({ page }) => {
    await page.goto(LAB)
    const button = page.getByRole('button', { name: 'Businesses' })
    await button.hover()
    await expect(button).toHaveAttribute('aria-expanded', 'true')
    await page.mouse.move(10, 400)
    await expect(button).toHaveAttribute('aria-expanded', 'false')
  })

  test('closes on outside click and when focus leaves', async ({ page }) => {
    await page.goto(LAB)
    const button = page.getByRole('button', { name: 'Businesses' })
    await button.click()
    await page.mouse.click(600, 500)
    await expect(button).toHaveAttribute('aria-expanded', 'false')

    await button.click()
    await page.keyboard.press('ArrowDown')
    for (let i = 0; i < 6; i++) await page.keyboard.press('Tab')
    await expect(button).toHaveAttribute('aria-expanded', 'false')
  })
})

test.describe('Mobile menu', () => {
  test.use({ viewport: { width: 600, height: 800 } })

  test('opens, traps focus, locks scroll, closes on Escape and returns focus', async ({ page }) => {
    await page.goto(LAB)
    const burger = page.getByRole('button', { name: 'Open menu' })
    await expect(burger).toBeVisible()
    await expect(page.locator('header').getByRole('link', { name: 'About us' })).toBeHidden()

    await burger.click()
    const close = page.getByRole('button', { name: 'Close menu' })
    await expect(close).toHaveAttribute('aria-expanded', 'true')
    await expect(page.locator('header').getByRole('link', { name: 'About us' })).toBeVisible()
    expect(await page.evaluate(() => document.body.style.overflow)).toBe('hidden')

    // Tab many times: focus must never leave the header.
    for (let i = 0; i < 25; i++) {
      await page.keyboard.press('Tab')
      const inside = await page.evaluate(() => Boolean(document.activeElement?.closest('header')))
      expect(inside).toBe(true)
    }
    for (let i = 0; i < 25; i++) {
      await page.keyboard.press('Shift+Tab')
      const inside = await page.evaluate(() => Boolean(document.activeElement?.closest('header')))
      expect(inside).toBe(true)
    }

    await page.keyboard.press('Escape')
    await expect(page.getByRole('button', { name: 'Open menu' })).toBeFocused()
    expect(await page.evaluate(() => document.body.style.overflow)).toBe('')
    await expect(page.locator('header').getByRole('link', { name: 'About us' })).toBeHidden()
  })

  test('the Businesses entry is an accordion inside the menu', async ({ page }) => {
    await page.goto(LAB)
    await page.getByRole('button', { name: 'Open menu' }).click()
    const businesses = page.getByRole('button', { name: 'Businesses' })
    await businesses.click()
    await expect(page.locator('.nav__dd-menu').getByRole('link')).toHaveCount(5)
    await expect(page.locator('.nav__dd-menu')).toBeVisible()
  })
})

test.describe('Header and footer come from the CMS', () => {
  test('editing site-settings in the admin changes the live site', async ({ page, request }) => {
    await deleteAllUsers()
    const creds = { email: 'cms-roundtrip@example.test', password: 'Correct-Horse-Battery-9' }
    await createUser(creds)

    const login = await request.post('/api/users/login', { data: creds })
    expect(login.ok()).toBe(true)
    const { token } = (await login.json()) as { token: string }
    const headers = { Authorization: `JWT ${token}` }

    const original = (await (await request.get('/api/globals/site-settings')).json()) as {
      email: string
      locationLine: string
    }
    const originalNav = (await (await request.get('/api/globals/navigation')).json()) as {
      cta: { label: string; href: string }
    }

    try {
      const edited = await request.post('/api/globals/site-settings', {
        headers,
        data: { email: 'round-trip@example.org', locationLine: 'Peshawar, Pakistan (edited)' },
      })
      expect(edited.ok()).toBe(true)
      const nav = await request.post('/api/globals/navigation', {
        headers,
        data: { cta: { label: 'Talk to us', href: '/contact' } },
      })
      expect(nav.ok()).toBe(true)

      await expect(async () => {
        await page.goto(LAB)
        await expect(page.getByRole('contentinfo')).toContainText('round-trip@example.org')
        await expect(page.getByRole('contentinfo')).toContainText('Peshawar, Pakistan (edited)')
        await expect(page.getByRole('link', { name: 'Talk to us' })).toBeVisible()
      }).toPass({ timeout: 15_000 })
    } finally {
      await request.post('/api/globals/site-settings', {
        headers,
        data: { email: original.email, locationLine: original.locationLine },
      })
      await request.post('/api/globals/navigation', { headers, data: { cta: originalNav.cta } })
      await deleteAllUsers()
    }
  })
})

test('the lab has no console errors or failed requests beyond routes built in later phases', async ({
  page,
}) => {
  const watched = watchProblems(page)
  await page.goto(LAB)
  await page.waitForLoadState('load')
  await page.waitForTimeout(1500)
  expect(watched.problems).toEqual([])
})
