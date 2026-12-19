/** Small display formatters shared by pages. All return plain text and never NaN. */

/** "184 KB", "1.2 MB". Zero, negative or unknown sizes give an empty string (the page omits it). */
export function formatBytes(bytes: number | null | undefined): string {
  if (typeof bytes !== 'number' || !Number.isFinite(bytes) || bytes <= 0) return ''
  if (bytes < 1024) return `${Math.round(bytes)} B`
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`
  const mb = bytes / (1024 * 1024)
  return `${mb >= 10 ? Math.round(mb) : Math.round(mb * 10) / 10} MB`
}

/** "1 page", "12 pages"; empty when the count is unknown. */
export function pagesText(pages: number | null | undefined): string {
  if (typeof pages !== 'number' || !Number.isInteger(pages) || pages < 1) return ''
  return pages === 1 ? '1 page' : `${pages} pages`
}

const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
]

/** "March 2025" from an ISO date; empty for a missing or invalid date. */
export function monthYear(value: string | null | undefined): string {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  return `${MONTHS[date.getUTCMonth()]} ${date.getUTCFullYear()}`
}
