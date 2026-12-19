import { queryTerms } from './project-search'

/**
 * The explorer's pure rules: filter, count, sort, slice. No React, no browser, so every rule is a
 * unit test. The same functions run on the server (first 12 cards) and in the browser.
 */

export const SORT_KEYS = ['featured', 'newest', 'oldest', 'az'] as const
export type SortKey = (typeof SORT_KEYS)[number]
export const VIEW_KEYS = ['cards', 'list'] as const
export type ViewKey = (typeof VIEW_KEYS)[number]

/** How many results one "Show more" adds, and how many show first. */
export const PAGE_SIZE = 12

/** The lean record the explorer needs for every project (nothing else leaves the server). */
export type ProjectListItem = {
  id: number
  slug: string
  title: string
  client: string
  place: string
  regions: string[]
  /** Start year; null when unknown. */
  year: number | null
  /** A range such as "2021 to 2023"; empty when there is none. */
  yearLabel: string
  /** The sector's key (for example "healthcare"); empty when none. */
  sector: string
  /** Business keys in business order. A shared project has more than one. */
  businessKeys: string[]
  flagship: boolean
  /** Headline figure as shown ("599 MW"), or empty. */
  figure: string
  hasDoc: boolean
  /** Normalised text of every searchable field (see project-search.ts). */
  searchText: string
}

export type FilterState = {
  q: string
  biz: string[]
  sector: string[]
  region: string[]
  year: number | null
  doc: boolean
  sort: SortKey
  view: ViewKey
  show: number
}

export const DEFAULT_STATE: FilterState = {
  q: '',
  biz: [],
  sector: [],
  region: [],
  year: null,
  doc: false,
  sort: 'featured',
  view: 'cards',
  show: PAGE_SIZE,
}

export type FacetGroup = 'biz' | 'sector' | 'region' | 'year' | 'doc'

const matchesQuery = (item: ProjectListItem, terms: string[]) =>
  terms.every((term) => item.searchText.includes(term))

/**
 * Projects that match the state. OR inside a group, AND between groups. `ignore` leaves one group
 * out, which is how an option's count is worked out without the group narrowing itself.
 */
export function applyFilters(
  items: readonly ProjectListItem[],
  state: Pick<FilterState, 'q' | 'biz' | 'sector' | 'region' | 'year' | 'doc'>,
  ignore?: FacetGroup,
): ProjectListItem[] {
  const terms = queryTerms(state.q)
  return items.filter((item) => {
    if (!matchesQuery(item, terms)) return false
    if (ignore !== 'biz' && state.biz.length > 0)
      if (!item.businessKeys.some((key) => state.biz.includes(key))) return false
    if (ignore !== 'sector' && state.sector.length > 0)
      if (!state.sector.includes(item.sector)) return false
    if (ignore !== 'region' && state.region.length > 0)
      if (!item.regions.some((key) => state.region.includes(key))) return false
    if (ignore !== 'year' && state.year !== null && item.year !== state.year) return false
    if (ignore !== 'doc' && state.doc && !item.hasDoc) return false
    return true
  })
}

export type FacetCounts = {
  biz: Record<string, number>
  sector: Record<string, number>
  region: Record<string, number>
  doc: number
}

/** Count of projects per option, given the selection in every OTHER group. A project counts once per option. */
export function facetCounts(
  items: readonly ProjectListItem[],
  state: Pick<FilterState, 'q' | 'biz' | 'sector' | 'region' | 'year' | 'doc'>,
): FacetCounts {
  const tally = (group: 'biz' | 'sector' | 'region') => {
    const counts: Record<string, number> = {}
    for (const item of applyFilters(items, state, group)) {
      const keys =
        group === 'biz' ? item.businessKeys : group === 'region' ? item.regions : [item.sector]
      for (const key of new Set(keys)) if (key) counts[key] = (counts[key] ?? 0) + 1
    }
    return counts
  }
  return {
    biz: tally('biz'),
    sector: tally('sector'),
    region: tally('region'),
    doc: applyFilters(items, { ...state, doc: true }, 'doc').filter((item) => item.hasDoc).length,
  }
}

const byTitle = (a: ProjectListItem, b: ProjectListItem) =>
  a.title.localeCompare(b.title, 'en', { sensitivity: 'base', numeric: true }) || a.id - b.id

/** Year descending, projects without a year last. */
const newestFirst = (a: ProjectListItem, b: ProjectListItem) => {
  if (a.year === b.year) return 0
  if (a.year === null) return 1
  if (b.year === null) return -1
  return b.year - a.year
}
const oldestFirst = (a: ProjectListItem, b: ProjectListItem) => {
  if (a.year === b.year) return 0
  if (a.year === null) return 1
  if (b.year === null) return -1
  return a.year - b.year
}

/** A new array in the chosen order. Never drops or repeats a project; ties fall back to title, then id. */
export function sortProjects(items: readonly ProjectListItem[], sort: SortKey): ProjectListItem[] {
  const copy = [...items]
  switch (sort) {
    case 'newest':
      return copy.sort((a, b) => newestFirst(a, b) || byTitle(a, b))
    case 'oldest':
      return copy.sort((a, b) => oldestFirst(a, b) || byTitle(a, b))
    case 'az':
      return copy.sort(byTitle)
    case 'featured':
    default:
      return copy.sort(
        (a, b) => Number(b.flagship) - Number(a.flagship) || newestFirst(a, b) || byTitle(a, b),
      )
  }
}

/** The first `show` items, never fewer than one page and never more than there are. */
export function visibleSlice<T>(items: readonly T[], show: number): T[] {
  const count = Number.isFinite(show) ? Math.max(PAGE_SIZE, Math.floor(show)) : PAGE_SIZE
  return items.slice(0, count)
}

/** Whether anything narrows the list (the "Clear all filters" button shows only then). */
export function hasActiveFilters(
  state: Pick<FilterState, 'q' | 'biz' | 'sector' | 'region' | 'year' | 'doc'>,
): boolean {
  return (
    queryTerms(state.q).length > 0 ||
    state.biz.length > 0 ||
    state.sector.length > 0 ||
    state.region.length > 0 ||
    state.year !== null ||
    state.doc
  )
}

/** The year as a visitor sees it: the range if there is one, else the year, else nothing. */
export function yearText(item: Pick<ProjectListItem, 'year' | 'yearLabel'>): string {
  return item.yearLabel || (item.year === null ? '' : String(item.year))
}

/**
 * Up to `limit` other projects from the same sector: flagships first, then newest. Never the project
 * itself. A project with no sector has none (a mixed bag would not be "related").
 */
export function relatedProjects(
  items: readonly ProjectListItem[],
  current: Pick<ProjectListItem, 'id' | 'sector'>,
  limit = 4,
): ProjectListItem[] {
  if (!current.sector) return []
  return sortProjects(
    items.filter((item) => item.id !== current.id && item.sector === current.sector),
    'featured',
  ).slice(0, limit)
}
