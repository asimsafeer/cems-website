/**
 * Timeline (Gantt) maths for the O&M contract bars. Pure: the clock is passed in, so tests can
 * pretend it is 2025, December 2026 or 2032. Positions are percentages of the axis width.
 *
 * The axis runs from 1 January of the first start year to 1 January after the last end year, so a
 * label for a year sits exactly where that year starts, whatever the range is.
 */

export type GanttInput = { start: Date | string; end: Date | string }

export type GanttScale = {
  /** Axis start and end as milliseconds since the epoch (UTC). */
  min: number
  max: number
  firstYear: number
  /** The year the axis ends at (its last label). */
  lastYear: number
}

const toTime = (value: Date | string): number => {
  const time = value instanceof Date ? value.getTime() : new Date(value).getTime()
  return Number.isFinite(time) ? time : Number.NaN
}

const yearStart = (year: number): number => Date.UTC(year, 0, 1)

/** The axis for a set of rows, or null when no row has two valid dates. */
export function ganttScale(rows: readonly GanttInput[]): GanttScale | null {
  const times = rows.flatMap((row) => [toTime(row.start), toTime(row.end)]).filter(Number.isFinite)
  if (times.length === 0) return null
  const firstYear = new Date(Math.min(...times)).getUTCFullYear()
  const latest = new Date(Math.max(...times))
  // An end exactly on 1 January belongs to the year before, so it does not add an empty year.
  const endsOnNewYear = latest.getTime() === yearStart(latest.getUTCFullYear())
  const lastYear = latest.getUTCFullYear() + (endsOnNewYear ? 0 : 1)
  return {
    min: yearStart(firstYear),
    max: yearStart(Math.max(lastYear, firstYear + 1)),
    firstYear,
    lastYear: Math.max(lastYear, firstYear + 1),
  }
}

/** Position of a moment on the axis, 0 to 100. Outside the axis it is clamped, never NaN. */
export function percentAt(date: Date | string | number, scale: GanttScale): number {
  const time = typeof date === 'number' ? date : toTime(date)
  if (!Number.isFinite(time)) return 0
  const span = scale.max - scale.min
  if (span <= 0) return 0
  return Math.min(100, Math.max(0, ((time - scale.min) / span) * 100))
}

export type Tick = { year: number; left: number }

/**
 * Labels for the axis, at the true position of each year start. At most `maxTicks` are returned, so
 * a long range thins out evenly (every 2nd, 3rd year) instead of crowding.
 */
export function tickPositions(scale: GanttScale, maxTicks = 8): Tick[] {
  const years = scale.lastYear - scale.firstYear
  const step = Math.max(1, Math.ceil((years + 1) / Math.max(maxTicks, 2)))
  const ticks: Tick[] = []
  for (let year = scale.firstYear; year <= scale.lastYear; year += step) {
    ticks.push({ year, left: percentAt(yearStart(year), scale) })
  }
  return ticks
}

/** Left edge and width of a bar, as percentages. The width is never negative. */
export function barGeometry(row: GanttInput, scale: GanttScale): { left: number; width: number } {
  const left = percentAt(row.start, scale)
  const right = percentAt(row.end, scale)
  return { left, width: Math.max(right - left, 0) }
}

/** Where "today" falls on the axis, or null when today is outside it (before the first or after the last year). */
export function todayMarker(now: Date, scale: GanttScale): number | null {
  const time = now.getTime()
  if (!Number.isFinite(time) || time < scale.min || time > scale.max) return null
  return percentAt(time, scale)
}
