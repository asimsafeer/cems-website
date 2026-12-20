import { getPayload, type Where } from 'payload'

import config from '@payload-config'

import { canViewEnquiries } from '@/access/roles'
import { APPLICATION_CSV_HEADER, applicationCsvRow, csvRow } from '@/lib/enquiry/csv'

export const dynamic = 'force-dynamic'

const STATUSES = ['new', 'shortlisted', 'interview', 'rejected', 'hired']
const DAY = /^\d{4}-\d{2}-\d{2}$/

/** Applications as CSV for admins and viewers (no CV files). Filters: status, from, to (YYYY-MM-DD). */
export async function GET(request: Request) {
  const payload = await getPayload({ config })
  const { user } = await payload.auth({ headers: request.headers })
  if (!user || !canViewEnquiries(user)) return new Response('Not allowed', { status: 403 })

  const params = new URL(request.url).searchParams
  const and: Where[] = []
  const status = params.get('status') ?? ''
  const from = params.get('from') ?? ''
  const to = params.get('to') ?? ''
  if (STATUSES.includes(status)) and.push({ status: { equals: status } })
  if (DAY.test(from)) and.push({ createdAt: { greater_than_equal: `${from}T00:00:00.000Z` } })
  if (DAY.test(to)) and.push({ createdAt: { less_than_equal: `${to}T23:59:59.999Z` } })

  const lines = [csvRow(APPLICATION_CSV_HEADER)]
  for (let page = 1; ; page += 1) {
    const result = await payload.find({
      collection: 'applications',
      where: and.length ? { and } : undefined,
      sort: '-createdAt',
      limit: 500,
      page,
      depth: 0,
      overrideAccess: true,
    })
    for (const doc of result.docs) lines.push(applicationCsvRow(doc))
    if (!result.hasNextPage) break
  }
  return new Response(`\uFEFF${lines.join('\r\n')}\r\n`, {
    headers: {
      'content-type': 'text/csv; charset=utf-8',
      'content-disposition': `attachment; filename="applications-${new Date().toISOString().slice(0, 10)}.csv"`,
      'cache-control': 'no-store',
    },
  })
}
