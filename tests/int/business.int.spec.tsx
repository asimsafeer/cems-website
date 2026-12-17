/* eslint-disable @typescript-eslint/no-non-null-assertion -- tests assert on values they just built */
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { useState } from 'react'
import { afterEach, describe, expect, it } from 'vitest'

import { FlagBars, formatBarValue } from '@/components/business/FlagBars'
import { stepPhoto } from '@/components/business/PhotoCarousel'
import { Stepper, progressWidth } from '@/components/business/Stepper'
import { Tabs } from '@/components/ui/Tabs'
import { nextTabIndex } from '@/lib/rovingTabs'
import { buildBusinessMap, figureRow, mayShow } from '@/lib/pages/business'
import { statMap } from '@/lib/figures'
import type { MediaView } from '@/lib/pages/shared'

afterEach(cleanup)

describe('nextTabIndex', () => {
  it('wraps with the arrows and jumps with Home and End', () => {
    expect(nextTabIndex(0, 3, 'ArrowDown', 'vertical')).toBe(1)
    expect(nextTabIndex(2, 3, 'ArrowDown', 'vertical')).toBe(0)
    expect(nextTabIndex(0, 3, 'ArrowUp', 'vertical')).toBe(2)
    expect(nextTabIndex(0, 3, 'ArrowRight', 'horizontal')).toBe(1)
    expect(nextTabIndex(1, 3, 'ArrowDown', 'horizontal')).toBeNull()
    expect(nextTabIndex(1, 3, 'Home', 'horizontal')).toBe(0)
    expect(nextTabIndex(1, 3, 'End', 'horizontal')).toBe(2)
    expect(nextTabIndex(0, 0, 'End', 'horizontal')).toBeNull()
  })
})

describe('Tabs in controlled mode', () => {
  function Harness() {
    const [value, setValue] = useState('b')
    return (
      <>
        <button type="button" onClick={() => setValue('c')}>
          outside
        </button>
        <Tabs
          label="Letters"
          tabs={['a', 'b', 'c'].map((id) => ({ id, label: id, content: `panel ${id}` }))}
          value={value}
          onValueChange={setValue}
        />
      </>
    )
  }
  it('follows the parent and reports clicks', () => {
    render(<Harness />)
    expect(screen.getByRole('tab', { name: 'b' }).getAttribute('aria-selected')).toBe('true')
    expect(screen.getByRole('tab', { name: 'b' }).getAttribute('tabindex')).toBe('0')
    expect(screen.getByRole('tab', { name: 'a' }).getAttribute('tabindex')).toBe('-1')
    fireEvent.click(screen.getByText('outside'))
    expect(screen.getByRole('tab', { name: 'c' }).getAttribute('aria-selected')).toBe('true')
    fireEvent.click(screen.getByRole('tab', { name: 'a' }))
    expect(screen.getByRole('tab', { name: 'a' }).getAttribute('aria-selected')).toBe('true')
  })
  it('wires aria-controls and aria-labelledby', () => {
    render(<Harness />)
    const tab = screen.getByRole('tab', { name: 'b' })
    const panel = document.getElementById(tab.getAttribute('aria-controls') ?? '')
    expect(panel?.getAttribute('role')).toBe('tabpanel')
    expect(panel?.getAttribute('aria-labelledby')).toBe(tab.id)
  })
})

describe('Stepper', () => {
  const steps = ['One', 'Two', 'Three', 'Four', 'Five'].map((title) => ({
    title,
    text: `${title} text`,
    bullets: ['x'],
    example: 'eg',
  }))
  const section = { eyebrow: '', heading: 'How we work', lead: '' }

  it('progress is 80 * i / (n - 1) and never divides by zero', () => {
    expect(progressWidth(0, 5)).toBe(0)
    expect(progressWidth(2, 5)).toBe(40)
    expect(progressWidth(4, 5)).toBe(80)
    expect(progressWidth(0, 1)).toBe(0)
    expect(progressWidth(0, 0)).toBe(0)
  })

  it('arrows, Home and End move the stage; earlier stages are done', () => {
    render(<Stepper section={section} steps={steps} />)
    const tabs = screen.getAllByRole('tab')
    tabs[0]?.focus()
    fireEvent.keyDown(tabs[0] as HTMLElement, { key: 'ArrowRight' })
    expect(screen.getByText('Stage 2 of 5')).toBeTruthy()
    fireEvent.keyDown(tabs[1] as HTMLElement, { key: 'End' })
    expect(screen.getByText('Stage 5 of 5')).toBeTruthy()
    expect(tabs[3]?.getAttribute('data-done')).toBe('true')
    expect(tabs[4]?.getAttribute('data-done')).toBe('false')
    fireEvent.keyDown(tabs[4] as HTMLElement, { key: 'Home' })
    expect(screen.getByText('Stage 1 of 5')).toBeTruthy()
  })

  it('renders nothing for no steps', () => {
    const { container } = render(<Stepper section={section} steps={[]} />)
    expect(container.innerHTML).toBe('')
  })
})

describe('FlagBars', () => {
  it('formats comma values and respects decimals', () => {
    expect(formatBarValue(1500, 0)).toBe('1,500')
    expect(formatBarValue(2.7, 1)).toBe('2.7')
    expect(formatBarValue(Number.NaN, 1)).toBe('0.0')
  })
  it('a max of 0 draws empty bars, not NaN', () => {
    render(
      <FlagBars
        bars={[
          { label: 'A', value: 0, note: '' },
          { label: 'B', value: 0, note: '' },
        ]}
        decimals={0}
        heading="h"
        hint=""
        unit=""
      />,
    )
    for (const fill of document.querySelectorAll<HTMLElement>('.flagbar__fill'))
      expect(fill.style.width).toBe('0%')
  })
  it('a bar is a toggle button that shows its note', () => {
    render(
      <FlagBars
        bars={[
          { label: 'A', value: 4, note: 'Note A' },
          { label: 'B', value: 2, note: 'Note B' },
        ]}
        decimals={0}
        heading=""
        hint=""
        unit=" MW"
      />,
    )
    const a = screen.getByRole('button', { name: /^A/ })
    expect(a.getAttribute('aria-pressed')).toBe('false')
    fireEvent.click(a)
    expect(a.getAttribute('aria-pressed')).toBe('true')
    expect(screen.getByText('Note A')).toBeTruthy()
    fireEvent.click(a)
    expect(screen.queryByText('Note A')).toBeNull()
  })
  it('shows nothing for no bars', () => {
    const { container } = render(<FlagBars bars={[]} decimals={0} heading="" hint="" unit="" />)
    expect(container.innerHTML).toBe('')
  })
})

describe('stepPhoto', () => {
  it('wraps and tolerates an empty list', () => {
    expect(stepPhoto(0, 3, 1)).toBe(1)
    expect(stepPhoto(2, 3, 1)).toBe(0)
    expect(stepPhoto(0, 3, -1)).toBe(2)
    expect(stepPhoto(0, 0, 1)).toBe(0)
  })
})

describe('figureRow', () => {
  const stats = statMap([{ key: 'brt-journeys', label: 'Journeys', display: '300M+' }])
  it('takes a bound figure from stats and keeps the page caption', () => {
    const figure = figureRow({ stat: 'brt-journeys', label: 'by the end of 2024' }, stats, 'k')
    expect(figure).toMatchObject({ value: '300', suffix: 'M+', label: 'by the end of 2024' })
  })
  it('a missing key is skipped, not shown wrong', () => {
    expect(figureRow({ stat: 'nope' }, stats, 'k')).toBeNull()
  })
  it('typed figures keep commas and decimals', () => {
    expect(figureRow({ value: '1,208', suffix: 'MW', label: 'x' }, stats, 'k')).toMatchObject({
      value: '1,208',
      suffix: 'MW',
    })
    expect(figureRow({ value: '5.2', suffix: ' MW', label: 'x' }, stats, 'k')).toMatchObject({
      value: '5.2',
    })
    expect(figureRow({ label: 'x' }, stats, 'k')).toBeNull()
  })
})

describe('rights gate', () => {
  const image = (rights: string): MediaView => ({
    url: '/x.webp',
    width: 10,
    height: 10,
    alt: 'x',
    decorative: false,
    rights,
  })
  it('blocks an image that needs clearing on the live site, shows it on a preview', () => {
    expect(mayShow(image('needs-clearing'), false, 'test')).toBe(false)
    expect(mayShow(image('needs-clearing'), true, 'test')).toBe(true)
    expect(mayShow(image('own'), false, 'test')).toBe(true)
    expect(mayShow(null, true, 'test')).toBe(false)
  })
})

describe('buildBusinessMap', () => {
  const districtDocs = [
    {
      code: 'peshawar',
      name: 'Peshawar',
      province: 'kp',
      centroidX: 10,
      centroidY: 10,
      path: 'm 0,0 5,0 0,5 z',
    },
  ]
  const section = {
    eyebrow: '',
    heading: 'Work in {districts} districts and {abroad} countries',
    lead: '',
  }
  const base = {
    districtDocs,
    types: [{ key: 'a', label: 'A', colour: '#112233' }],
    codeById: new Map<number, string>(),
    extraStats: [],
    section,
  }
  const site = (id: number, over: Record<string, unknown>) => ({
    location: { id, name: `Place ${id}`, ...over },
    items: [{ type: 'a', text: 'Did work' }],
  })

  it('counts from the data and keeps places abroad in the list', () => {
    const map = buildBusinessMap({
      ...base,
      sites: [
        site(1, { province: 'kp', districts: [{ code: 'peshawar' }] }),
        site(2, { abroad: true, country: 'Oman' }),
        site(3, { abroad: true, country: 'Saudi Arabia' }),
      ],
    })
    expect(map?.section.heading).toBe('Work in 1 districts and two countries')
    expect(map?.locations.map((l) => l.abroad)).toEqual([false, true, true])
    expect(map?.stats.map((s) => s.value)).toEqual(['1', '1', '2'])
  })

  it('a place naming a district with no outline fails the build, not the browser', () => {
    expect(() =>
      buildBusinessMap({
        ...base,
        sites: [site(1, { province: 'kp', districts: [{ code: 'atlantis' }] })],
      }),
    ).toThrow(/unknown district "atlantis"/)
  })

  it('no sites means no map section', () => {
    expect(buildBusinessMap({ ...base, sites: [] })).toBeNull()
  })

  it('a district without an outline fails too', () => {
    expect(() =>
      buildBusinessMap({
        ...base,
        districtDocs: [{ ...districtDocs[0]!, path: ' ' }],
        sites: [site(1, { province: 'kp', districts: [{ code: 'peshawar' }] })],
      }),
    ).toThrow(/no outline/)
  })
})
