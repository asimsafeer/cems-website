import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'

import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { ExplorerView, type ExplorerHandlers } from '@/components/projects/ExplorerView'
import { FacilityTiles } from '@/components/projects/FacilityTiles'
import { GrowthChartView } from '@/components/projects/GrowthChart'
import { RegionBarsView } from '@/components/projects/RegionBars'
import { layoutTiles } from '@/lib/facility-tiles'
import { DEFAULT_STATE, type FilterState, facetCounts, sortProjects } from '@/lib/project-filters'
import { buildGrowth } from '@/lib/project-growth'

import { BUSINESS_ORDER, fixtureProjects, project } from '../helpers/projectFixtures'

afterEach(cleanup)

const labels = {
  businessNames: { energy: 'CEMS Energy', mep: 'CEMS MEP' },
  sectorLabels: { healthcare: 'Healthcare' },
}
const businesses = [
  { key: 'energy', label: 'CEMS Energy' },
  { key: 'mep', label: 'CEMS MEP' },
]

function view(count: number, patch: Partial<FilterState> = {}, on?: ExplorerHandlers) {
  const items = Array.from({ length: count }, (_, i) =>
    project(i + 1, { title: `Project ${String(i + 1).padStart(2, '0')}`, sector: 'healthcare' }),
  )
  const state = { ...DEFAULT_STATE, ...patch }
  return render(
    <ExplorerView
      businesses={businesses}
      counts={facetCounts(items, state)}
      hasDocuments={false}
      labels={labels}
      on={on}
      queryValue=""
      regions={[]}
      results={sortProjects(items, state.sort)}
      sectors={[{ key: 'healthcare', label: 'Healthcare' }]}
      state={state}
      total={items.length}
    />,
  )
}

describe('ExplorerView with 0, 1, 12, 13 and many results', () => {
  it('0: an empty state, no button to show more', () => {
    view(0)
    expect(screen.getByText('No projects match')).toBeTruthy()
    expect(screen.getByText('No projects found')).toBeTruthy()
    expect(screen.queryByRole('button', { name: /Show \d+ more/ })).toBeNull()
    expect(screen.queryByRole('list')).toBeNull()
  })
  it('0 with filters: offers to clear them', () => {
    const clear = vi.fn()
    view(0, { biz: ['energy'] }, { clear } as unknown as ExplorerHandlers)
    fireEvent.click(
      within(document.querySelector('.xp__empty') as HTMLElement).getByRole('button', {
        name: 'Clear all filters',
      }),
    )
    expect(clear).toHaveBeenCalled()
  })
  it('1: one card, singular wording', () => {
    view(1)
    expect(screen.getAllByRole('link')).toHaveLength(1)
    expect(screen.getByText('Showing all 1 project')).toBeTruthy()
  })
  it('exactly 12: all shown, no button', () => {
    view(12)
    expect(screen.getAllByRole('link')).toHaveLength(12)
    expect(screen.queryByRole('button', { name: /Show \d+ more/ })).toBeNull()
  })
  it('13: 12 shown and a button for the last one', () => {
    view(13)
    expect(screen.getAllByRole('link')).toHaveLength(12)
    expect(screen.getByRole('button', { name: 'Show 1 more' })).toBeTruthy()
  })
  it('30 with show=24: 24 shown, button says 6', () => {
    view(30, { show: 24 })
    expect(screen.getAllByRole('link')).toHaveLength(24)
    expect(screen.getByRole('button', { name: 'Show 6 more' })).toBeTruthy()
  })
  it('the list view is a table whose title cells are links, with the same items', () => {
    view(13, { view: 'list' })
    const table = screen.getByRole('table')
    expect(within(table).getAllByRole('row')).toHaveLength(13) // header + 12
    expect(within(table).getAllByRole('link')).toHaveLength(12)
  })
  it('cards have the title as their link text and contain no heading', () => {
    view(2)
    expect(screen.getByRole('link', { name: 'Project 01' })).toBeTruthy()
    expect(screen.queryByRole('heading')).toBeNull()
  })
  it('a project with a missing year, client and figure shows no placeholders', () => {
    render(
      <ExplorerView
        businesses={businesses}
        counts={facetCounts(fixtureProjects(), DEFAULT_STATE)}
        hasDocuments={false}
        labels={labels}
        queryValue=""
        regions={[]}
        results={[project(1, { title: 'Bare', sector: '' })]}
        sectors={[]}
        state={DEFAULT_STATE}
        total={1}
      />,
    )
    const card = screen.getByRole('link', { name: 'Bare' }).closest('li') as HTMLElement
    expect(card.textContent).not.toMatch(/[—–]|undefined|null|NaN/)
    expect(card.querySelector('.pcard__meta')).toBeNull()
    expect(card.querySelector('.pcard__fig')).toBeNull()
  })
  it('the work-order filter is not offered when no project has a document', () => {
    view(3)
    expect(screen.queryByRole('button', { name: /With a work order/ })).toBeNull()
  })
  it('chips are pressed buttons, and one with no matches is disabled', () => {
    view(3, { sector: ['healthcare'], biz: [] })
    expect(screen.getByRole('button', { name: /^Healthcare/ }).getAttribute('aria-pressed')).toBe(
      'true',
    )
    expect(
      (screen.getByRole('button', { name: /^CEMS Energy/ }) as HTMLButtonElement).disabled,
    ).toBe(true)
  })
})

describe('GrowthChartView and RegionBarsView', () => {
  const businessOptions = BUSINESS_ORDER.map((key) => ({
    key,
    name: key,
    shortName: key,
    href: `/businesses/${key}`,
    logoOnDark: null,
  }))
  it('draws nothing for no data, and never divides by zero', () => {
    const { container } = render(
      <GrowthChartView
        businesses={businessOptions}
        chart={buildGrowth([], BUSINESS_ORDER)}
        selected={null}
      />,
    )
    expect(container.innerHTML).toBe('')
    expect(render(<RegionBarsView max={1} rows={[]} selected={[]} />).container.innerHTML).toBe('')
  })
  it('one bar per year, a plain-text description of each, empty years not clickable', () => {
    const chart = buildGrowth(fixtureProjects(), BUSINESS_ORDER)
    render(<GrowthChartView businesses={businessOptions} chart={chart} selected={2022} />)
    const buttons = screen.getAllByRole('button')
    expect(buttons).toHaveLength(chart.years.length)
    expect(
      screen
        .getByRole('button', { name: /2022: 2 projects\. mep 2/i })
        .getAttribute('aria-pressed'),
    ).toBe('true')
    expect(
      (screen.getByRole('button', { name: /2020: no projects/ }) as HTMLButtonElement).disabled,
    ).toBe(true)
  })
  it('region bars are toggle buttons with their counts', () => {
    const onChange = vi.fn()
    render(
      <RegionBarsView
        max={6}
        onChange={onChange}
        rows={[{ key: 'kp', label: 'Khyber Pakhtunkhwa', count: 6 }]}
        selected={['bl']}
      />,
    )
    fireEvent.click(screen.getByRole('button', { name: 'Khyber Pakhtunkhwa: 6 projects' }))
    expect(onChange).toHaveBeenCalledWith(['bl', 'kp'])
  })
})

describe('FacilityTiles', () => {
  it('draws exactly as many tiles as the numbers say, none overlapping or outside the box', () => {
    const { tiles, total } = layoutTiles([
      { label: 'Health', count: 16, tone: 'primary' },
      { label: 'Education', count: 76, tone: 'dark' },
    ])
    expect(total).toBe(92)
    expect(tiles).toHaveLength(92)
    expect(tiles.filter((t) => t.tone === 'primary')).toHaveLength(16)
    const keys = new Set(tiles.map((t) => `${t.x},${t.y}`))
    expect(keys.size).toBe(92)
    for (const t of tiles) {
      expect(t.x).toBeGreaterThanOrEqual(0)
      expect(t.y).toBeGreaterThanOrEqual(0)
      expect(t.x + t.size).toBeLessThanOrEqual(440.01)
      expect(t.y + t.size).toBeLessThanOrEqual(360.01)
    }
  })
  it('handles 0, 1 and bad numbers', () => {
    expect(layoutTiles([]).tiles).toEqual([])
    expect(layoutTiles([{ label: 'x', count: 0, tone: 'dark' }]).total).toBe(0)
    expect(layoutTiles([{ label: 'x', count: Number.NaN, tone: 'dark' }]).tiles).toEqual([])
    expect(layoutTiles([{ label: 'x', count: 1, tone: 'dark' }]).tiles).toHaveLength(1)
  })
  it('renders an accessible description and nothing for no tiles', () => {
    const { container } = render(<FacilityTiles groups={[]} />)
    expect(container.innerHTML).toBe('')
    render(<FacilityTiles groups={[{ label: 'Health', count: 3, tone: 'primary' }]} />)
    expect(screen.getByRole('img', { name: '3 facilities: 3 Health' })).toBeTruthy()
  })
})

describe('no fixed counts in the Projects components', () => {
  it('never hardcodes the number of projects, years, cases or documents', () => {
    const dir = join(process.cwd(), 'src/components/projects')
    for (const file of readdirSync(dir).filter((f) => /\.tsx?$/.test(f))) {
      const source = readFileSync(join(dir, file), 'utf8')
      expect(source, file).not.toMatch(/\b(72|75|53|2017|2026)\b/)
      expect(source, file).not.toMatch(/href=["']#["']/)
    }
  })
})
