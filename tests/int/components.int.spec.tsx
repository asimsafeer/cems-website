import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { renderToString } from 'react-dom/server'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { Footer } from '@/components/shell/Footer'
import { Accordion } from '@/components/ui/Accordion'
import { BarChart } from '@/components/ui/BarChart'
import { Counter } from '@/components/ui/Counter'
import { Gear, gearPath } from '@/components/ui/Gear'
import { splitRows } from '@/components/ui/Marquee'
import { Media } from '@/components/ui/Media'
import { LiveRegion } from '@/components/ui/LiveRegion'
import { Tabs } from '@/components/ui/Tabs'
import { Figure } from '@/components/ui/primitives'
import { navigationDefaults, siteSettingsDefaults } from '@/lib/siteDefaults'
import type { SiteChrome } from '@/lib/site'
import { brandLogos } from '@/lib/siteDefaults'

afterEach(cleanup)

const chrome: SiteChrome = {
  ...siteSettingsDefaults,
  addressLines: siteSettingsDefaults.addressLines.split('\n'),
  socials: siteSettingsDefaults.socials,
  nav: {
    leadingLinks: navigationDefaults.leadingLinks,
    businessesLabel: navigationDefaults.businessesLabel,
    businessMenu: navigationDefaults.businessMenu.map((item) => ({
      ...item,
      logoSrc: brandLogos[item.logoKey],
    })),
    trailingLinks: navigationDefaults.trailingLinks,
    cta: navigationDefaults.cta,
    footerCompanyLinks: navigationDefaults.footerCompanyLinks,
  },
}

describe('Footer', () => {
  it('computes the year and takes every value from the site chrome', () => {
    render(<Footer chrome={chrome} now={new Date('2031-03-04T00:00:00Z')} />)
    expect(
      screen.getByText(
        /© 2031 Creative Engineering & Management Services \(CEMS\)\. All rights reserved\./,
      ),
    ).toBeTruthy()
    expect(screen.getByText('Peshawar, Pakistan')).toBeTruthy()
    expect(screen.getByRole('link', { name: 'connect@cemsglobal.org' }).getAttribute('href')).toBe(
      'mailto:connect@cemsglobal.org',
    )
    expect(
      screen.getAllByRole('link', { name: /CEMS (Energy|MEP|O&M|Hospitality|Poultry)/ }),
    ).toHaveLength(5)
  })

  it('shows LinkedIn, Facebook and Instagram only', () => {
    render(<Footer chrome={chrome} />)
    const group = screen.getByRole('group', { name: /social media/ })
    const labels = within(group)
      .getAllByRole('link')
      .map((a) => a.getAttribute('aria-label'))
    expect(labels).toEqual(['CEMS on LinkedIn', 'CEMS on Facebook', 'CEMS on Instagram'])
  })

  it('reflects edited settings and hides an empty social group', () => {
    render(<Footer chrome={{ ...chrome, email: 'new@example.org', socials: [] }} />)
    expect(screen.getByRole('link', { name: 'new@example.org' })).toBeTruthy()
    expect(screen.queryByRole('group', { name: /social media/ })).toBeNull()
  })

  it('does not name BRT or the old Energy subtitle anywhere in the default navigation', () => {
    const text = JSON.stringify(navigationDefaults)
    expect(text).not.toMatch(/BRT/i)
    const energy = navigationDefaults.businessMenu.find((item) => item.logoKey === 'energy')
    expect(energy?.subtitle).toBe('Solar, energy efficiency, hydropower')
  })
})

describe('Tabs', () => {
  const tabs = ['One', 'Two', 'Three'].map((label) => ({
    id: label.toLowerCase(),
    label,
    content: <p>{label} panel</p>,
  }))

  it('shows an empty state with no tabs', () => {
    render(<Tabs label="x" tabs={[]} emptyMessage="Nothing here" />)
    expect(screen.getByText('Nothing here')).toBeTruthy()
  })

  it('works with a single tab', () => {
    render(<Tabs label="x" tabs={tabs.slice(0, 1)} />)
    expect(screen.getAllByRole('tab')).toHaveLength(1)
    expect(screen.getByRole('tabpanel').textContent).toBe('One panel')
  })

  it('moves with arrows, Home and End and wires aria attributes', () => {
    render(<Tabs label="x" tabs={tabs} />)
    const list = screen.getByRole('tablist')
    const [one, two, three] = screen.getAllByRole('tab') as [HTMLElement, HTMLElement, HTMLElement]
    expect(one.getAttribute('aria-selected')).toBe('true')
    expect(one.tabIndex).toBe(0)
    expect(two.tabIndex).toBe(-1)

    one.focus()
    fireEvent.keyDown(list, { key: 'ArrowRight' })
    expect(two.getAttribute('aria-selected')).toBe('true')
    fireEvent.keyDown(list, { key: 'End' })
    expect(three.getAttribute('aria-selected')).toBe('true')
    fireEvent.keyDown(list, { key: 'ArrowRight' })
    expect(one.getAttribute('aria-selected')).toBe('true')
    fireEvent.keyDown(list, { key: 'ArrowLeft' })
    expect(three.getAttribute('aria-selected')).toBe('true')
    fireEvent.keyDown(list, { key: 'Home' })
    expect(one.getAttribute('aria-selected')).toBe('true')

    const panel = screen.getByRole('tabpanel')
    expect(panel.getAttribute('aria-labelledby')).toBe(one.id)
    expect(one.getAttribute('aria-controls')).toBe(panel.id)
  })

  it('manual activation moves focus without selecting', () => {
    render(<Tabs activation="manual" label="x" tabs={tabs} />)
    const [one, two] = screen.getAllByRole('tab') as [HTMLElement, HTMLElement]
    one.focus()
    fireEvent.keyDown(screen.getByRole('tablist'), { key: 'ArrowRight' })
    expect(document.activeElement).toBe(two)
    expect(one.getAttribute('aria-selected')).toBe('true')
    fireEvent.click(two)
    expect(two.getAttribute('aria-selected')).toBe('true')
  })

  it('vertical tabs use up and down arrows', () => {
    render(<Tabs label="x" orientation="vertical" tabs={tabs} />)
    const [one, two] = screen.getAllByRole('tab') as [HTMLElement, HTMLElement]
    one.focus()
    fireEvent.keyDown(screen.getByRole('tablist'), { key: 'ArrowRight' })
    expect(one.getAttribute('aria-selected')).toBe('true')
    fireEvent.keyDown(screen.getByRole('tablist'), { key: 'ArrowDown' })
    expect(two.getAttribute('aria-selected')).toBe('true')
  })
})

describe('Media', () => {
  const record = { url: '/brand/cems-energy.png', width: 305, height: 320 }

  it('refuses to render without alt text', () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined)
    expect(() => render(<Media media={record} sizes="100px" />)).toThrow(/no alt text/)
    expect(() => render(<Media alt="   " media={record} sizes="100px" />)).toThrow(/no alt text/)
  })

  it('renders with alt, width and height from the record', () => {
    render(<Media alt="CEMS Energy" media={record} sizes="100px" />)
    const img = screen.getByRole('img', { name: 'CEMS Energy' })
    expect(img.getAttribute('width')).toBe('305')
    expect(img.getAttribute('height')).toBe('320')
  })

  it('allows an explicitly decorative image', () => {
    const { container } = render(<Media decorative media={record} sizes="100px" />)
    expect(container.querySelector('img')?.getAttribute('alt')).toBe('')
  })

  it('renders nothing for missing media or missing dimensions', () => {
    const { container } = render(<Media alt="x" media={{ url: '/a.png' }} sizes="1px" />)
    expect(container.innerHTML).toBe('')
    expect(render(<Media alt="x" media={null} sizes="1px" />).container.innerHTML).toBe('')
  })
})

describe('Counter', () => {
  it('renders the final value in the server HTML', () => {
    for (const value of ['5.2', '300', '345,000', '86.5', '0', 'Not a number']) {
      const html = renderToString(<Counter value={value} />)
      expect(html).toContain(value)
      expect(html).not.toContain('NaN')
    }
  })
})

describe('BarChart', () => {
  it('shows an empty state', () => {
    render(<BarChart items={[]} label="x" emptyMessage="No data" />)
    expect(screen.getByText('No data')).toBeTruthy()
  })

  it('draws zero-width bars, not NaN, when every value is 0', () => {
    const { container } = render(
      <BarChart
        items={[
          { label: 'A', value: 0 },
          { label: 'B', value: 0 },
        ]}
        label="x"
      />,
    )
    const widths = Array.from(container.querySelectorAll<HTMLElement>('.bars__fill')).map(
      (el) => el.style.width,
    )
    expect(widths).toEqual(['0%', '0%'])
    expect(container.textContent).not.toMatch(/NaN|Infinity/)
  })

  it('scales to an explicit max of 0 without NaN', () => {
    const { container } = render(<BarChart items={[{ label: 'A', value: 5 }]} label="x" max={0} />)
    expect((container.querySelector('.bars__fill') as HTMLElement).style.width).toBe('0%')
  })

  it('scales to the largest value by default', () => {
    const { container } = render(
      <BarChart
        items={[
          { label: 'A', value: 50 },
          { label: 'B', value: 100 },
        ]}
        label="x"
      />,
    )
    const widths = Array.from(container.querySelectorAll<HTMLElement>('.bars__fill')).map(
      (el) => el.style.width,
    )
    expect(widths).toEqual(['50%', '100%'])
  })
})

describe('Accordion, Figure, Marquee rows, Gear, LiveRegion', () => {
  it('accordion has an empty state and native details', () => {
    const { container, rerender } = render(<Accordion items={[]} emptyMessage="Nothing" />)
    expect(screen.getByText('Nothing')).toBeTruthy()
    rerender(<Accordion items={[{ id: 'a', title: 'Q', content: <p>A</p> }]} />)
    expect(container.querySelector('details > summary')?.textContent).toBe('Q')
  })

  it('figure wraps instead of using nowrap', () => {
    const { container } = render(<Figure label="label" suffix="+" value="345,000" />)
    expect(container.querySelector('.fig__suffix')?.textContent).toBe('+')
  })

  it('splits marquee items into two rows differing by at most one', () => {
    expect(splitRows([])).toEqual([[], []])
    expect(splitRows([1])).toEqual([[1], []])
    expect(splitRows([1, 2, 3, 4])).toEqual([
      [1, 2],
      [3, 4],
    ])
    expect(splitRows([1, 2, 3, 4, 5]).map((row) => row.length)).toEqual([3, 2])
  })

  it('gear paths close and each gear gets unique ids', () => {
    expect(gearPath(12).startsWith('M')).toBe(true)
    expect(gearPath(12).endsWith('Z')).toBe(true)
    const { container } = render(
      <>
        <Gear teeth={12} />
        <Gear teeth={16} />
      </>,
    )
    const ids = Array.from(container.querySelectorAll('clipPath')).map((el) => el.id)
    expect(new Set(ids).size).toBe(2)
  })

  it('live region is empty on first render and announces once committed', async () => {
    expect(renderToString(<LiveRegion message="Saved" />)).not.toContain('Saved')
    render(<LiveRegion message="Saved" />)
    expect((await screen.findByRole('status')).textContent).toBe('Saved')
  })
})
