import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

let pathname = '/'
vi.mock('next/navigation', () => ({ usePathname: () => pathname }))

import { Header } from '@/components/shell/Header'
import { brandLogos, navigationDefaults } from '@/lib/siteDefaults'

afterEach(cleanup)

const props = {
  logoAlt: 'CEMS, Creative Engineering & Management Services',
  leadingLinks: navigationDefaults.leadingLinks,
  businessesLabel: 'Businesses',
  businessMenu: navigationDefaults.businessMenu.map((item) => ({
    ...item,
    logoSrc: brandLogos[item.logoKey],
  })),
  trailingLinks: navigationDefaults.trailingLinks,
  cta: navigationDefaults.cta,
}

describe('Header', () => {
  it('marks only the current page with aria-current', () => {
    pathname = '/about'
    render(<Header {...props} />)
    const current = screen
      .getAllByRole('link')
      .filter((a) => a.getAttribute('aria-current') === 'page')
    expect(current.map((a) => a.textContent)).toEqual(['About us'])
  })

  it('marks Home only on the home page', () => {
    pathname = '/'
    render(<Header {...props} />)
    const current = screen
      .getAllByRole('link')
      .filter((a) => a.getAttribute('aria-current') === 'page')
    expect(current.map((a) => a.textContent)).toEqual(['Home'])
  })

  it('marks the Businesses button and the business link on a business page', () => {
    pathname = '/businesses/energy'
    render(<Header {...props} />)
    expect(screen.getByRole('button', { name: /Businesses/ }).getAttribute('data-current')).toBe(
      'true',
    )
    const business = screen
      .getAllByRole('link')
      .find((a) => a.getAttribute('aria-current') === 'page')
    expect(business?.textContent).toContain('CEMS Energy')
  })

  it('toggles the Businesses disclosure and wires aria-controls', () => {
    pathname = '/'
    render(<Header {...props} />)
    const button = screen.getByRole('button', { name: /Businesses/ })
    expect(button.getAttribute('aria-expanded')).toBe('false')
    fireEvent.click(button)
    expect(button.getAttribute('aria-expanded')).toBe('true')
    expect(document.getElementById(button.getAttribute('aria-controls') ?? '')).toBeTruthy()
    fireEvent.keyDown(button, { key: 'Escape' })
    expect(button.getAttribute('aria-expanded')).toBe('false')
  })

  it('burger toggles label, aria-expanded and closes on Escape', () => {
    pathname = '/'
    render(<Header {...props} />)
    const burger = screen.getByRole('button', { name: 'Open menu' })
    expect(burger.getAttribute('aria-expanded')).toBe('false')
    fireEvent.click(burger)
    const open = screen.getByRole('button', { name: 'Close menu' })
    expect(open.getAttribute('aria-expanded')).toBe('true')
    expect(document.body.style.overflow).toBe('hidden')
    fireEvent.keyDown(open, { key: 'Escape' })
    expect(screen.getByRole('button', { name: 'Open menu' }).getAttribute('aria-expanded')).toBe(
      'false',
    )
    expect(document.body.style.overflow).toBe('')
  })

  it('has a labelled main navigation and a CTA from the navigation global', () => {
    pathname = '/'
    render(<Header {...props} cta={{ label: 'Talk to us', href: '/contact' }} />)
    expect(screen.getByRole('navigation', { name: 'Main' })).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Talk to us' }).getAttribute('href')).toBe('/contact')
  })
})
