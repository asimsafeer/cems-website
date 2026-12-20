import { getPayload, type Where } from 'payload'

import config from '@payload-config'

import { canViewEnquiries } from '@/access/roles'
import { ENQUIRY_CSV_HEADER, csvRow, enquiryCsvRow } from '@/lib/enquiry/csv'
import { isBusiness } from '@/lib/enquiry/options'

export const dynamic = 'force-dynamic'

const STATUSES = ['new', 'in-progress', 'replied', 'closed', 'spam']
const DAY = /^\d{4}-\d{2}-\d{2}$/

/** Enquiries as CSV for admins and viewers. Filters: business, status, from, to (YYYY-MM-DD). */
export async function GET(request: Request) {
  const payload = await getPayload({ config })
  const { user } = await payload.auth({ headers: request.headers })
  if (!user || !canViewEnquiries(user)) return new Response('Not allowed', { status: 403 })

  const params = new URL(request.url).searchParams
  const and: Where[] = []
  const business = params.get('business') ?? ''
  const status = params.get('status') ?? ''
  const from = params.get('from') ?? ''
  const to = params.get('to') ?? ''
  if (isBusiness(business)) and.push({ business: { equals: business } })
  if (STATUSES.includes(status)) and.push({ status: { equals: status } })
  if (DAY.test(from)) and.push({ createdAt: { greater_than_equal: `${from}T00:00:00.000Z` } })
  if (DAY.test(to)) and.push({ createdAt: { less_than_equal: `${to}T23:59:59.999Z` } })

  const lines = [csvRow(ENQUIRY_CSV_HEADER)]
  for (let page = 1; ; page += 1) {
    const result = await payload.find({
      collection: 'enquiries',
      where: and.length ? { and } : undefined,
      sort: '-createdAt',
      limit: 500,
      page,
      depth: 0,
      overrideAccess: true,
    })
    for (const doc of result.docs) lines.push(enquiryCsvRow(doc))
    if (!result.hasNextPage) break
  }

  return new Response(`\uFEFF${lines.join('\r\n')}\r\n`, {
    headers: {
      'content-type': 'text/csv; charset=utf-8',
      'content-disposition': `attachment; filename="enquiries-${new Date().toISOString().slice(0, 10)}.csv"`,
      'cache-control': 'no-store',
    },
  })
}
