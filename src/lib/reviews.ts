export type ReviewRow = {
  quote: string
  name: string
  role?: string | null
  source?: string | null
  reviewDate?: string | null
  consentGiven?: boolean | null
  _status?: string | null
}

/** A review is shown only with recorded written consent and only when published. */
export function visibleReviews<T extends ReviewRow>(rows: readonly T[]): T[] {
  return rows.filter(
    (row) =>
      row.consentGiven === true &&
      (row._status === undefined || row._status === null || row._status === 'published') &&
      row.quote.trim() !== '' &&
      row.name.trim() !== '',
  )
}

/** "Colonel · Google Reviews, March 2026": only the parts that exist. Dates are month and year. */
export function reviewMeta(
  row: Pick<ReviewRow, 'role' | 'source' | 'reviewDate'>,
  locale = 'en-GB',
): string {
  const parts: string[] = []
  if (row.role?.trim()) parts.push(row.role.trim())
  const source = row.source?.trim() ?? ''
  let date = ''
  if (row.reviewDate) {
    const parsed = new Date(row.reviewDate)
    if (!Number.isNaN(parsed.getTime()))
      date = parsed.toLocaleDateString(locale, { month: 'long', year: 'numeric', timeZone: 'UTC' })
  }
  const origin = [source, date].filter(Boolean).join(', ')
  if (origin) parts.push(origin)
  return parts.join(' · ')
}
