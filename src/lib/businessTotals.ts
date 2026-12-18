/** Numbers a business page computes from its own data instead of storing them. */

const finite = (n: unknown): number => (typeof n === 'number' && Number.isFinite(n) ? n : 0)

/** Sum of the sizes of the sites, in kW, rounded to one decimal so 121 + 48 + 24 is 193. */
export function sumKw(sites: readonly { kw?: number | null }[]): number {
  const total = sites.reduce((sum, site) => sum + finite(site.kw), 0)
  return Math.round(total * 10) / 10
}

export const siteCount = (sites: readonly unknown[]): number => sites.length

export type MapStatSite = {
  abroad: boolean
  province?: string | null
  districtIds: readonly string[]
}

/**
 * Counts for the map's stats row and heading: distinct districts and provinces inside Pakistan, and
 * how many places are abroad.
 */
export function mapStats(sites: readonly MapStatSite[]): {
  districts: number
  provinces: number
  abroad: number
} {
  const local = sites.filter((site) => !site.abroad)
  return {
    districts: new Set(local.flatMap((site) => site.districtIds)).size,
    provinces: new Set(local.map((site) => site.province).filter(Boolean)).size,
    abroad: sites.length - local.length,
  }
}

/** Format a kW total for a figure: "193" (the unit is shown beside it). */
export const formatKw = (kw: number): string =>
  Number.isInteger(kw)
    ? kw.toLocaleString('en-US')
    : kw.toLocaleString('en-US', { maximumFractionDigits: 1 })
