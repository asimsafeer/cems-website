export type FarmFigures = {
  name: string
  sheds: number
  birdsPerFlock: number
  flocksPerYear: number
  solarKw: number | null
  since: number | null
}

export type FarmTotals = {
  farms: number
  sheds: number
  birdsPerFlock: number
  /** The same for every farm, or null when farms differ (then use `flocksRange`). */
  flocksPerYear: number | null
  flocksRange: { min: number; max: number }
  birdsPerYear: number
  solarKw: number
}

const num = (value: number | null | undefined): number =>
  typeof value === 'number' && Number.isFinite(value) ? value : 0

/** Everything the numbers strip, the capacity bar and the cycle footer show, added up from the farms. */
export function farmTotals(farms: readonly FarmFigures[]): FarmTotals {
  const flocks = farms.map((farm) => num(farm.flocksPerYear))
  const min = flocks.length ? Math.min(...flocks) : 0
  const max = flocks.length ? Math.max(...flocks) : 0
  return {
    farms: farms.length,
    sheds: farms.reduce((sum, farm) => sum + num(farm.sheds), 0),
    birdsPerFlock: farms.reduce((sum, farm) => sum + num(farm.birdsPerFlock), 0),
    flocksPerYear: flocks.length > 0 && min === max ? min : null,
    flocksRange: { min, max },
    birdsPerYear: farms.reduce(
      (sum, farm) => sum + num(farm.birdsPerFlock) * num(farm.flocksPerYear),
      0,
    ),
    solarKw: farms.reduce((sum, farm) => sum + num(farm.solarKw), 0),
  }
}

/** Birds a farm raises in a year. */
export const birdsPerYear = (farm: Pick<FarmFigures, 'birdsPerFlock' | 'flocksPerYear'>): number =>
  num(farm.birdsPerFlock) * num(farm.flocksPerYear)

/** Percent of `total` (0 when the total is 0). Rounded to one decimal. */
export function sharePercent(part: number, total: number): number {
  if (!(total > 0) || !Number.isFinite(part)) return 0
  return Math.round(Math.min(100, Math.max(0, (part / total) * 100)) * 10) / 10
}

/** Start years of the farms, oldest first, each year once. */
export function startYears(farms: readonly Pick<FarmFigures, 'since'>[]): number[] {
  return [
    ...new Set(farms.map((farm) => farm.since).filter((y): y is number => typeof y === 'number')),
  ].sort((a, b) => a - b)
}

/** One mark per flock in a year, never fewer than 0 or more than 12. */
export const cycleDashes = (flocksPerYear: number | null): number =>
  flocksPerYear === null ? 0 : Math.min(12, Math.max(0, Math.round(flocksPerYear)))

export type KwBar = { label: string; kw: number; percent: number; total: boolean }

/** Solar bars: each farm over the total (a farm with no solar is left out), plus the total bar. */
export function kwBars(
  farms: readonly Pick<FarmFigures, 'name' | 'solarKw'>[],
  totalLabel: string,
): KwBar[] {
  const withSolar = farms.filter((farm) => num(farm.solarKw) > 0)
  const total = withSolar.reduce((sum, farm) => sum + num(farm.solarKw), 0)
  if (total === 0) return []
  return [
    ...withSolar.map((farm) => ({
      label: farm.name,
      kw: num(farm.solarKw),
      percent: sharePercent(num(farm.solarKw), total),
      total: false,
    })),
    { label: totalLabel, kw: total, percent: 100, total: true },
  ]
}

const WORDS = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten']
/** A capitalised number word for small counts ("Five"), digits otherwise. */
export const numberWord = (n: number): string => WORDS[n] ?? n.toLocaleString('en-US')

const grouped = (n: number): string => n.toLocaleString('en-US')
const lower = (s: string): string => s.toLowerCase()
const upperFirst = (s: string): string => s.slice(0, 1).toUpperCase() + s.slice(1)

/** "Naguman farm" gives "Naguman": the name as it reads in running text. */
export const shortFarmName = (name: string): string => name.replace(/\s+farm$/i, '').trim()

/**
 * Values for the `{token}` placeholders in the poultry wording, added up from the farms. A token
 * that has no honest value (flocks a year when farms differ) gives a range instead of a guess.
 * `{farmList}` reads "Naguman (four sheds) and Chamkani (one shed)".
 */
export function poultryTokens(
  farms: readonly (FarmFigures & { name: string })[],
): Record<string, string> {
  const t = farmTotals(farms)
  const flocks =
    t.flocksPerYear !== null
      ? String(t.flocksPerYear)
      : `${t.flocksRange.min} to ${t.flocksRange.max}`
  const flocksWord = t.flocksPerYear !== null ? lower(numberWord(t.flocksPerYear)) : flocks
  const farmCount = numberWord(t.farms)
  const shedWord = (n: number) => `${lower(numberWord(n))} ${n === 1 ? 'shed' : 'sheds'}`
  const names = farms.map((farm) => `${shortFarmName(farm.name)} (${shedWord(farm.sheds)})`)
  return {
    sheds: String(t.sheds),
    shedsWord: lower(numberWord(t.sheds)),
    ShedsWord: numberWord(t.sheds),
    farms: String(t.farms),
    farmsWord: lower(farmCount),
    FarmsWord: farmCount,
    birds: grouped(t.birdsPerFlock),
    birdsYear: grouped(t.birdsPerYear),
    flocks,
    flocksWord,
    FlocksWord: upperFirst(flocksWord),
    kw: grouped(Math.round(t.solarKw * 10) / 10),
    farmList:
      names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names.at(-1)}` : (names[0] ?? ''),
  }
}
