/**
 * Solar estimator logic (plan appendix E). Pure functions: the constants come in as `config`, which is
 * the `solar-estimator` global, so an editor changing a number changes every estimate.
 *
 * Nothing here returns NaN or Infinity: bad input is turned into a clamped value plus a message the
 * page shows next to the field.
 */

export type SolarConfig = {
  yieldKwhPerKwYear: number
  panelKw: number
  areaM2PerKw: number
  co2TonnesPerKwYear: number
  treeTonnesPerYear: number
  /** Lowest and highest monthly use the number field accepts, in kWh. */
  inputMin: number
  inputMax: number
}

export type SolarResult = {
  /** Monthly use that was actually used (after clamping), in kWh. */
  monthlyKwh: number
  /** Share of the use the system covers, 0 to 1. */
  coverage: number
  kw: number
  panels: number
  areaM2: number
  generationKwh: number
  co2Tonnes: number
  trees: number
  sharePercent: number
}

export type SolarDisplay = {
  kw: string
  panels: string
  area: string
  generation: string
  co2: string
  trees: string
  share: string
}

const finite = (n: number, fallback = 0): number => (Number.isFinite(n) ? n : fallback)
const positive = (n: number, fallback: number): number =>
  Number.isFinite(n) && n > 0 ? n : fallback

/** Whole number with thousands separators: 54,000. */
export const formatWhole = (n: number): string =>
  Math.round(finite(n)).toLocaleString('en-US', { maximumFractionDigits: 0 })

/** One decimal under 10 (2.8), otherwise a whole number with separators (4,138). */
export const formatSmart = (n: number): string => {
  const value = finite(n)
  return value < 10 ? value.toFixed(1) : formatWhole(value)
}

/**
 * The estimate for a monthly use and a coverage. `monthlyKwh` is clamped to the accepted range and
 * `coverage` to 0..1, so the result is always finite.
 *
 *   kW         = monthly x 12 x coverage / yield
 *   panels     = ceil(kW / panel size)
 *   area       = kW x area per kW
 *   generation = kW x yield
 *   CO2        = kW x CO2 per kW
 *   trees      = round(CO2 / CO2 per tree)
 */
export function calcSolar(monthlyKwh: number, coverage: number, config: SolarConfig): SolarResult {
  const min = positive(config.inputMin, 1)
  const max = Math.max(positive(config.inputMax, min), min)
  const monthly = Math.min(Math.max(finite(monthlyKwh, min), min), max)
  const cover = Math.min(Math.max(finite(coverage, 1), 0), 1)

  const yieldKwh = positive(config.yieldKwhPerKwYear, 1)
  const kw = (monthly * 12 * cover) / yieldKwh
  const co2Tonnes = kw * finite(config.co2TonnesPerKwYear)
  const treeFactor = positive(config.treeTonnesPerYear, Number.POSITIVE_INFINITY)

  return {
    monthlyKwh: monthly,
    coverage: cover,
    kw,
    panels: Math.ceil(kw / positive(config.panelKw, Number.POSITIVE_INFINITY)) || 0,
    areaM2: kw * finite(config.areaM2PerKw),
    generationKwh: kw * yieldKwh,
    co2Tonnes,
    trees: Math.round(co2Tonnes / treeFactor) || 0,
    sharePercent: Math.round(cover * 100),
  }
}

export function formatSolar(result: SolarResult): SolarDisplay {
  return {
    kw: formatSmart(result.kw),
    panels: formatWhole(result.panels),
    area: formatWhole(result.areaM2),
    generation: formatWhole(result.generationKwh),
    co2: formatSmart(result.co2Tonnes),
    trees: formatWhole(result.trees),
    share: `${result.sharePercent}%`,
  }
}

export type UsageCheck = {
  /** The use to calculate with, or null when there is nothing usable yet (empty or not a number). */
  value: number | null
  /** What to tell the visitor, or null when the input was fine as typed. */
  message: string | null
}

const group = (n: number): string => n.toLocaleString('en-US')

/**
 * Check what was typed in the monthly-use field.
 * - empty or not a number: no value, ask for a number;
 * - zero, negative, or below the minimum: use the minimum and say so;
 * - above the maximum: use the maximum and say so;
 * - a decimal: rounded to a whole kWh, quietly.
 */
export function validateUsage(
  raw: string | number | null | undefined,
  config: Pick<SolarConfig, 'inputMin' | 'inputMax'>,
): UsageCheck {
  const { inputMin: min, inputMax: max } = config
  const text = raw === null || raw === undefined ? '' : String(raw).trim()
  if (text === '') {
    return { value: null, message: 'Enter your monthly electricity use in kWh.' }
  }
  // Accept "6,000" as people write it; refuse everything else that is not a plain number.
  const cleaned = text.replace(/,/g, '')
  if (!/^-?\d+(\.\d+)?$/.test(cleaned)) {
    return { value: null, message: 'Use numbers only, for example 6000.' }
  }
  const number = Number(cleaned)
  if (!Number.isFinite(number)) {
    return { value: null, message: 'Use numbers only, for example 6000.' }
  }
  if (number < min) {
    return {
      value: min,
      message: `The estimate needs at least ${group(min)} kWh a month, so it is shown for ${group(min)} kWh.`,
    }
  }
  if (number > max) {
    return {
      value: max,
      message: `Above ${group(max)} kWh a month we size the system with our engineers. The estimate is shown for ${group(max)} kWh.`,
    }
  }
  return { value: Math.round(number), message: null }
}

/** How many panel tiles to draw and how many more there are. */
export function panelTiles(panels: number, limit = 60): { shown: number; more: number } {
  const total = Math.max(0, Math.floor(finite(panels)))
  return { shown: Math.min(total, limit), more: Math.max(total - limit, 0) }
}

/** Replace `{yield}` in the editor's note with the current yield, grouped (1,450). */
export function noteWithYield(note: string, yieldKwhPerKwYear: number): string {
  return note.replaceAll('{yield}', group(Math.round(finite(yieldKwhPerKwYear))))
}

/**
 * Query string for the enquiry form so the estimate arrives with the message (Phase 8 reads
 * `business`, `estimate-kw`, `estimate-kwh` and `estimate-cover`).
 */
export function estimateQuery(result: SolarResult): string {
  const params = new URLSearchParams({
    business: 'energy',
    'estimate-kw': result.kw < 10 ? result.kw.toFixed(1) : String(Math.round(result.kw)),
    'estimate-kwh': String(Math.round(result.monthlyKwh)),
    'estimate-cover': String(result.sharePercent),
  })
  return params.toString()
}
