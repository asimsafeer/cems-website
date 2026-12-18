import { describe, expect, it } from 'vitest'

import {
  buildGrowth,
  portfolioSegments,
  primaryBusiness,
  regionCounts,
  shortYear,
} from '@/lib/project-growth'
import { formatBytes, monthYear, pagesText } from '@/lib/format'
import { normaliseText } from '@/lib/project-search'

import { BUSINESS_ORDER, fixtureProjects, project } from '../helpers/projectFixtures'

const items = fixtureProjects()

describe('buildGrowth', () => {
  const growth = buildGrowth(items, BUSINESS_ORDER)
  it('years run from the first to the last project year, empty years included', () => {
    expect(growth.years.map((row) => row.year)).toEqual([2019, 2020, 2021, 2022, 2023, 2024, 2025])
    expect(growth.years.find((row) => row.year === 2020)?.total).toBe(0)
  })
  it('bars sum to the projects with a year, and the caveat numbers add up', () => {
    expect(growth.years.reduce((sum, row) => sum + row.total, 0)).toBe(growth.withYear)
    expect(growth.withYear).toBe(6)
    expect(growth.missing).toBe(2)
    expect(growth.total).toBe(8)
  })
  it('a shared project is drawn once, under its first business', () => {
    const row2021 = growth.years.find((row) => row.year === 2021)
    expect(row2021?.byBusiness.energy).toBe(1)
    expect(row2021?.byBusiness.mep).toBe(0)
  })
  it('per-business counts in a year add up to that year', () => {
    for (const row of growth.years) {
      expect(Object.values(row.byBusiness).reduce((a, b) => a + b, 0)).toBe(row.total)
    }
  })
  it('does not divide by zero for no projects or none with a year', () => {
    const empty = buildGrowth([], BUSINESS_ORDER)
    expect(empty).toMatchObject({ years: [], max: 1, withYear: 0, total: 0, missing: 0 })
    const none = buildGrowth([project(1, { title: 'x' })], BUSINESS_ORDER)
    expect(none.years).toEqual([])
    expect(none.missing).toBe(1)
    expect(none.max).toBeGreaterThan(0)
  })
  it('one year gives one bar', () => {
    expect(
      buildGrowth([project(1, { title: 'x', year: 2024 })], BUSINESS_ORDER).years,
    ).toHaveLength(1)
  })
  it('max is computed from the data', () => {
    expect(growth.max).toBe(2)
  })
})

describe('portfolioSegments', () => {
  it('counts each project once by first tag, and reports the shared ones', () => {
    const seg = portfolioSegments(items, BUSINESS_ORDER)
    expect(seg.total).toBe(8)
    expect(Object.values(seg.primary).reduce((a, b) => a + b, 0)).toBe(8)
    expect(seg.shared).toBe(3)
    expect(seg.tagged.energy).toBe(4)
    expect(seg.tagged.mep).toBe(6)
  })
  it('a project with only unknown businesses is not drawn but is still in the total', () => {
    const seg = portfolioSegments(
      [project(1, { title: 'x', businessKeys: ['zzz'] })],
      BUSINESS_ORDER,
    )
    expect(seg.total).toBe(1)
    expect(Object.values(seg.primary).reduce((a, b) => a + b, 0)).toBe(0)
  })
  it('primaryBusiness follows business order, not tag order', () => {
    expect(primaryBusiness({ businessKeys: ['mep', 'energy'] }, BUSINESS_ORDER)).toBe('energy')
  })
})

describe('regionCounts', () => {
  it('counts by region in the given order and leaves out empty ones', () => {
    const { rows, max } = regionCounts(items, ['kp', 'pj', 'bl', 'sa'])
    expect(rows).toEqual([
      { key: 'kp', count: 6 },
      { key: 'bl', count: 2 },
      { key: 'sa', count: 1 },
    ])
    expect(max).toBe(6)
  })
  it('never has a zero maximum', () => {
    expect(regionCounts([], ['kp']).max).toBe(1)
  })
})

describe('formatting and text helpers', () => {
  it('shortYear', () => expect(shortYear(2026)).toBe('26'))
  it('formatBytes', () => {
    expect(formatBytes(512)).toBe('512 B')
    expect(formatBytes(188_416)).toBe('184 KB')
    expect(formatBytes(1_258_291)).toBe('1.2 MB')
    expect(formatBytes(0)).toBe('')
    expect(formatBytes(null)).toBe('')
    expect(formatBytes(Number.NaN)).toBe('')
  })
  it('pagesText', () => {
    expect(pagesText(1)).toBe('1 page')
    expect(pagesText(3)).toBe('3 pages')
    expect(pagesText(0)).toBe('')
    expect(pagesText(undefined)).toBe('')
  })
  it('monthYear', () => {
    expect(monthYear('2025-03-01T00:00:00.000Z')).toBe('March 2025')
    expect(monthYear('garbage')).toBe('')
    expect(monthYear(null)).toBe('')
  })
  it('normaliseText', () => {
    expect(normaliseText('  Café   ZÜRICH ')).toBe('cafe zurich')
    expect(normaliseText(2024)).toBe('2024')
    expect(normaliseText(null)).toBe('')
  })
})
