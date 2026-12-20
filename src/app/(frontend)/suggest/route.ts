import { NextResponse } from 'next/server'

import { labelFromSlug, nearbyPages } from '@/lib/seo/nearby'
import { getSitemapEntries, STATIC_PATHS } from '@/lib/seo/sitemap'

// Pages near a mistyped address, for the 404 page. Fetched by the browser only when the 404 page
// is shown, so the list of pages is not shipped inside every page of the site.
export const dynamic = 'force-dynamic'

export async function GET(request: Request) {
  const path = new URL(request.url).searchParams.get('path') ?? ''
  if (path.length === 0 || path.length > 200) return NextResponse.json({ pages: [] })
  try {
    const entries = await getSitemapEntries()
    const candidates = entries
      .filter((entry) => !STATIC_PATHS.includes(entry.path as (typeof STATIC_PATHS)[number]))
      .map((entry) => ({
        path: entry.path,
        label: labelFromSlug(entry.path.split('/').filter(Boolean).pop() ?? entry.path),
      }))
    return NextResponse.json({ pages: nearbyPages(path, candidates) })
  } catch {
    return NextResponse.json({ pages: [] })
  }
}
