import { describe, expect, it } from 'vitest'

import {
  DEFAULT_STATE,
  type FilterState,
  type ProjectListItem,
  SORT_KEYS,
  applyFilters,
  facetCounts,
  hasActiveFilters,
  sortProjects,
  visibleSlice,
  relatedProjects,
  yearText,
} from '@/lib/project-filters'

import { fixtureProjects, project } from '../helpers/projectFixtures'

const items = fixtureProjects()
const state = (patch: Partial<FilterState>): FilterState => ({ ...DEFAULT_STATE, ...patch })
const ids = (list: ProjectListItem[]) => list.map((p) => p.id).sort((a, b) => a - b)

describe('applyFilters: OR inside a group, AND between groups', () => {
  it('returns everything for an empty selection', () => {
    expect(applyFilters(items, state({}))).toHaveLength(items.length)
  })
  it('business is OR: Energy or Poultry', () => {
    expect(ids(applyFilters(items, state({ biz: ['energy', 'poultry'] })))).toEqual([1, 2, 3, 6, 7])
  })
  it('a project with two business tags matches either, and appears once', () => {
    const energy = applyFilters(items, state({ biz: ['energy'] }))
    const mep = applyFilters(items, state({ biz: ['mep'] }))
    expect(energy.filter((p) => p.id === 1)).toHaveLength(1)
    expect(mep.filter((p) => p.id === 1)).toHaveLength(1)
    const both = applyFilters(items, state({ biz: ['energy', 'mep'] }))
    expect(new Set(both.map((p) => p.id)).size).toBe(both.length)
  })
  it('groups are AND: Energy and Healthcare finds nothing, Energy and Hydropower finds three', () => {
    expect(applyFilters(items, state({ biz: ['energy'], sector: ['healthcare'] }))).toHaveLength(0)
    expect(ids(applyFilters(items, state({ biz: ['energy'], sector: ['hydropower'] })))).toEqual([
      1, 2, 3,
    ])
  })
  it('region is OR over a project that has several regions', () => {
    expect(ids(applyFilters(items, state({ region: ['bl'] })))).toEqual([4, 6])
  })
  it('year is a single value and leaves out projects with no year', () => {
    expect(ids(applyFilters(items, state({ year: 2022 })))).toEqual([5, 8])
    expect(applyFilters(items, state({ year: 2022 })).every((p) => p.year !== null)).toBe(true)
  })
  it('"with a work order" matches exactly the projects that have a document', () => {
    expect(ids(applyFilters(items, state({ doc: true })))).toEqual(
      ids(items.filter((p) => p.hasDoc)),
    )
  })
  it('works for projects with no client and no year', () => {
    expect(applyFilters(items, state({ q: 'turbat' }))[0]?.client).toBe('')
  })
})

describe('applyFilters: search', () => {
  const find = (q: string) => ids(applyFilters(items, state({ q })))
  it('finds by title, client, place, sector, scope, site, business, region and year', () => {
    expect(find('karora')).toEqual([3])
    expect(find('unhcr')).toEqual([6])
    expect(find('kalam')).toEqual([1])
    expect(find('humanitarian')).toEqual([6])
    expect(find('powerhouse')).toEqual([1])
    expect(find('landi kotal')).toEqual([6])
    expect(find('florid')).toEqual([])
    expect(find('cems poultry')).toEqual([7])
    expect(find('2025')).toEqual([6])
    expect(find('2023')).toEqual([5]) // year label range
    expect(find('sa')).toContain(8) // region key text
  })
  it('is case and accent insensitive, and trims', () => {
    expect(find('  CAFE zurich ')).toEqual([5])
    expect(find('Café')).toEqual([5])
  })
  it('every word must match, in any order', () => {
    expect(find('solar unhcr')).toEqual([6])
    expect(find('unhcr karora')).toEqual([])
  })
  it('treats regex characters as plain text and never throws', () => {
    for (const q of ['(', '[', '.*', '\\', '(?<', '$^', '+', '?']) {
      expect(() => applyFilters(items, state({ q }))).not.toThrow()
    }
    expect(find('.*')).toEqual([])
    expect(find('(')).toEqual([])
  })
  it('finds a title that really contains the character', () => {
    const odd = [project(50, { title: 'Block (A) [north] a.b' })]
    expect(ids(applyFilters(odd, state({ q: '(a)' })))).toEqual([50])
    expect(ids(applyFilters(odd, state({ q: '[north]' })))).toEqual([50])
    expect(ids(applyFilters(odd, state({ q: 'a.b' })))).toEqual([50])
    expect(ids(applyFilters(odd, state({ q: 'a.*b' })))).toEqual([])
  })
})

describe('facetCounts', () => {
  it('a group does not narrow its own counts, other groups do', () => {
    const counts = facetCounts(items, state({ sector: ['hydropower'], biz: ['energy'] }))
    // business counts ignore the business choice but obey sector: 3 hydropower plants, all MEP too
    expect(counts.biz.energy).toBe(3)
    expect(counts.biz.mep).toBe(3)
    expect(counts.biz.poultry).toBeUndefined()
    // sector counts ignore sector but obey business: energy has hydropower 3 and humanitarian 1
    expect(counts.sector.hydropower).toBe(3)
    expect(counts.sector.humanitarian).toBe(1)
  })
  it('a shared project is counted once per option', () => {
    const counts = facetCounts(items, state({}))
    expect(counts.biz.energy).toBe(4)
    expect(counts.sector.hydropower).toBe(3)
  })
  it('counts documents', () => {
    expect(facetCounts(items, state({})).doc).toBe(2)
    expect(facetCounts(items, state({ biz: ['poultry'] })).doc).toBe(0)
  })
  it('is empty for no projects', () => {
    expect(facetCounts([], state({}))).toEqual({ biz: {}, sector: {}, region: {}, doc: 0 })
  })
})

describe('sortProjects', () => {
  const order = (sort: (typeof SORT_KEYS)[number]) => sortProjects(items, sort).map((p) => p.id)
  it('Featured: flagship first, then newest, projects without a year last', () => {
    // flagships 6 (2025) and 1 (2021); then 7 (2024), 5 (2022), 8 (2022), 2 (2019); then no year 4, 3
    expect(order('featured')).toEqual([6, 1, 7, 8, 5, 2, 4, 3])
  })
  it('Newest and Oldest keep no-year projects last', () => {
    expect(order('newest')).toEqual([6, 7, 8, 5, 1, 2, 4, 3])
    expect(order('oldest')).toEqual([2, 1, 8, 5, 7, 6, 4, 3])
  })
  it('A to Z is locale aware (Aardvark before Café, accents do not jump to the end)', () => {
    const titles = sortProjects(items, 'az').map((p) => p.title)
    expect(titles[0]).toBe('Aardvark Tower')
    expect(titles.indexOf('Café Zürich Residence')).toBeLessThan(
      titles.indexOf('Daral Khwar Hydropower Plant'),
    )
  })
  it('no project is lost or repeated under any sort, and the input is not changed', () => {
    const before = items.map((p) => p.id)
    for (const sort of SORT_KEYS) {
      const sorted = sortProjects(items, sort)
      expect(ids(sorted)).toEqual([...before].sort((a, b) => a - b))
    }
    expect(items.map((p) => p.id)).toEqual(before)
  })
  it('is stable for equal keys (same year, same title)', () => {
    const twins = [
      project(2, { title: 'Twin', year: 2020 }),
      project(1, { title: 'Twin', year: 2020 }),
    ]
    expect(sortProjects(twins, 'newest').map((p) => p.id)).toEqual([1, 2])
  })
})

describe('visibleSlice', () => {
  const many = Array.from({ length: 30 }, (_, i) => i)
  it('shows 12, then 24, then everything, with no repeats', () => {
    expect(visibleSlice(many, 12)).toHaveLength(12)
    expect(visibleSlice(many, 24)).toEqual(many.slice(0, 24))
    expect(visibleSlice(many, 100)).toEqual(many)
  })
  it('handles 0, 1, 12 and 13 results', () => {
    expect(visibleSlice([], 12)).toEqual([])
    expect(visibleSlice([1], 12)).toEqual([1])
    expect(visibleSlice(many.slice(0, 12), 12)).toHaveLength(12)
    expect(visibleSlice(many.slice(0, 13), 12)).toHaveLength(12)
  })
  it('ignores a bad count', () => {
    expect(visibleSlice(many, Number.NaN)).toHaveLength(12)
    expect(visibleSlice(many, -5)).toHaveLength(12)
  })
})

describe('small helpers', () => {
  it('hasActiveFilters', () => {
    expect(hasActiveFilters(DEFAULT_STATE)).toBe(false)
    expect(hasActiveFilters(state({ q: '   ' }))).toBe(false)
    expect(hasActiveFilters(state({ year: 2020 }))).toBe(true)
    expect(hasActiveFilters(state({ doc: true }))).toBe(true)
  })
  it('yearText prefers the range and omits unknown years', () => {
    expect(yearText({ year: 2022, yearLabel: '2022 to 2023' })).toBe('2022 to 2023')
    expect(yearText({ year: 2022, yearLabel: '' })).toBe('2022')
    expect(yearText({ year: null, yearLabel: '' })).toBe('')
  })
})

describe('relatedProjects', () => {
  it('same sector only, never the project itself, flagship first, at most 4', () => {
    const many = [
      project(1, { title: 'A', sector: 'healthcare', year: 2020 }),
      project(2, { title: 'B', sector: 'healthcare', year: 2024 }),
      project(3, { title: 'C', sector: 'healthcare', flagship: true, year: 2010 }),
      project(4, { title: 'D', sector: 'healthcare' }),
      project(5, { title: 'E', sector: 'healthcare', year: 2022 }),
      project(6, { title: 'F', sector: 'healthcare', year: 2021 }),
      project(7, { title: 'G', sector: 'commercial' }),
    ]
    const related = relatedProjects(many, many[0] as ProjectListItem)
    expect(related.map((p) => p.id)).toEqual([3, 2, 5, 6])
    expect(related.some((p) => p.id === 1)).toBe(false)
  })
  it('is empty without a sector or with no other project', () => {
    expect(relatedProjects(items, { id: 99, sector: '' })).toEqual([])
    expect(
      relatedProjects([project(1, { title: 'Only', sector: 'x' })], { id: 1, sector: 'x' }),
    ).toEqual([])
  })
})
