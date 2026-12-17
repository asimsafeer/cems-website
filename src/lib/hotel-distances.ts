/** Drive-time chips on the Kalam distances. `null` means "any time". */
export const TIME_LIMITS: readonly (number | null)[] = [null, 30, 60, 90]

export type DistanceRow = { place: string; km: number; minutes: number }

/** "12 min", "1 h 2 min", "2 h". A drive of 0 minutes reads "0 min". */
export function formatDuration(minutes: number): string {
  const total = Math.max(0, Math.round(Number.isFinite(minutes) ? minutes : 0))
  if (total < 60) return `${total} min`
  const hours = Math.floor(total / 60)
  const rest = total % 60
  return rest === 0 ? `${hours} h` : `${hours} h ${rest} min`
}

/** The longest distance in the list; 0 for an empty list, so a bar never divides by zero. */
export function maxKm(rows: readonly { km: number }[]): number {
  return rows.reduce((max, row) => (Number.isFinite(row.km) && row.km > max ? row.km : max), 0)
}

/** Bar width in percent: km over the longest distance, clamped to 0..100. */
export function barPercent(km: number, max: number): number {
  if (!(max > 0) || !Number.isFinite(km)) return 0
  return Math.min(100, Math.max(0, (km / max) * 100))
}

/** Rows within the limit (inclusive). `null` keeps everything. */
export function filterByLimit<T extends { minutes: number }>(
  rows: readonly T[],
  limit: number | null,
): T[] {
  return limit === null ? [...rows] : rows.filter((row) => row.minutes <= limit)
}

/** "Showing 3 of 8 places" (the noun comes from the caller, so the page owns the wording). */
export function countLine(shown: number, total: number, template: string): string {
  return template.replace('{shown}', String(shown)).replace('{total}', String(total))
}
