import { NextResponse } from 'next/server'

import { getEnv } from '@/env'
import { getRedirectRows } from '@/lib/redirectsData'

// Read by src/proxy.ts only. Needs the shared secret so the list is not a public endpoint.
export const dynamic = 'force-dynamic'

export async function GET(request: Request) {
  if (request.headers.get('x-internal-key') !== getEnv().CRON_SECRET) {
    return new NextResponse(null, { status: 404 })
  }
  return NextResponse.json({ rows: await getRedirectRows() })
}
