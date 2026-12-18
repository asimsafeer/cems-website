import type { ProjectListItem } from './project-filters'

/** Numbers behind the growth chart, the portfolio panel and the region bars. Zero-safe throughout. */

export type GrowthYear = {
  year: number
  total: number
  /** Count per business key; every business has an entry, possibly 0. */
  byBusiness: Record<string, number>
}

export type Growth = {
  years: GrowthYear[]
  /** The tallest bar, never below 1 (so a scale is never zero). */
  max: number
  withYear: number
  total: number
  missing: number
}

/** The business a project is drawn under: its first tag in business order. */
export function primaryBusiness(
  item: Pick<ProjectListItem, 'businessKeys'>,
  order: readonly string[],
): string | null {
  const ranked = item.businessKeys
    .map((key) => ({ key, rank: order.indexOf(key) }))
    .filter((entry) => entry.rank !== -1)
    .sort((a, b) => a.rank - b.rank)
  return ranked[0]?.key ?? null
}

/** Every year from the first to the last project year (empty years included), stacked by business. */
export function buildGrowth(items: readonly ProjectListItem[], order: readonly string[]): Growth {
  const dated = items.filter(
    (item): item is ProjectListItem & { year: number } => item.year !== null,
  )
  const total = items.length
  if (dated.length === 0) {
    return { years: [], max: 1, withYear: 0, total, missing: total }
  }
  const first = Math.min(...dated.map((item) => item.year))
  const last = Math.max(...dated.map((item) => item.year))
  const years: GrowthYear[] = []
  for (let year = first; year <= last; year += 1) {
    years.push({
      year,
      total: 0,
      byBusiness: Object.fromEntries(order.map((key) => [key, 0])),
    })
  }
  for (const item of dated) {
    const row = years[item.year - first]
    const key = primaryBusiness(item, order)
    if (!row || !key) continue
    row.total += 1
    row.byBusiness[key] = (row.byBusiness[key] ?? 0) + 1
  }
  return {
    years,
    max: Math.max(1, ...years.map((row) => row.total)),
    withYear: dated.length,
    total,
    missing: total - dated.length,
  }
}

/** Two-digit form of a year, for narrow charts. */
export const shortYear = (year: number): string => String(year).slice(-2).padStart(2, '0')

/** Counts for the portfolio panel: once per project by first tag, plus how many are shared. */
export function portfolioSegments(items: readonly ProjectListItem[], order: readonly string[]) {
  const primary: Record<string, number> = Object.fromEntries(order.map((key) => [key, 0]))
  const tagged: Record<string, number> = Object.fromEntries(order.map((key) => [key, 0]))
  let shared = 0
  for (const item of items) {
    const key = primaryBusiness(item, order)
    if (key) primary[key] = (primary[key] ?? 0) + 1
    const known = item.businessKeys.filter((tag) => order.includes(tag))
    if (known.length > 1) shared += 1
    for (const tag of new Set(known)) tagged[tag] = (tagged[tag] ?? 0) + 1
  }
  return { primary, tagged, shared, total: items.length }
}

export type RegionCount = { key: string; count: number }

/** Projects per region, in the given region order, empty regions left out. A project counts in each of its regions. */
export function regionCounts(
  items: readonly ProjectListItem[],
  order: readonly string[],
): { rows: RegionCount[]; max: number } {
  const counts = new Map<string, number>()
  for (const item of items)
    for (const key of new Set(item.regions)) counts.set(key, (counts.get(key) ?? 0) + 1)
  const rows = order
    .map((key) => ({ key, count: counts.get(key) ?? 0 }))
    .filter((row) => row.count > 0)
  return { rows, max: Math.max(1, ...rows.map((row) => row.count)) }
}
