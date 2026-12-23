import { type NextRequest, NextResponse } from 'next/server'

import { indexRedirects, normalisePath, resolveRedirect, type RedirectRow } from '@/lib/redirects'

/**
 * Serves the redirects editors add in the admin (301, single hop). The fixed old addresses
 * (the prototype and the WordPress site) are served earlier by next.config.ts. The list is fetched from an internal route, cached in
 * memory for a short while, and refreshed when it is saved (the route reads a tagged cache).
 */

const TTL_MS = 30_000
let cache: { at: number; map: Map<string, string> } | null = null

async function loadMap(origin: string): Promise<Map<string, string>> {
  if (cache && Date.now() - cache.at < TTL_MS) return cache.map
  try {
    const response = await fetch(`${origin}/redirects-map`, {
      headers: { 'x-internal-key': process.env.CRON_SECRET ?? '' },
      cache: 'no-store',
    })
    if (response.ok) {
      const { rows } = (await response.json()) as { rows: RedirectRow[] }
      cache = { at: Date.now(), map: indexRedirects(rows) }
      return cache.map
    }
  } catch {
    // Database or network trouble: keep serving pages; use the last list we had, if any.
  }
  cache = { at: Date.now(), map: cache?.map ?? new Map() }
  return cache.map
}

export async function proxy(request: NextRequest) {
  const { pathname, origin } = request.nextUrl
  const map = await loadMap(origin)
  if (map.size === 0) return NextResponse.next()
  const target = resolveRedirect(pathname, map)
  if (!target || normalisePath(target) === normalisePath(pathname)) return NextResponse.next()
  const destination = /^https?:\/\//i.test(target) ? new URL(target) : new URL(target, origin)
  return NextResponse.redirect(destination, 301)
}

export const config = {
  // Only real pages: not the admin, the API, Next internals, files or the internal list itself.
  matcher: [
    {
      source:
        '/((?!admin|api|_next|redirects-map|suggest|og|brand|documents|exports|favicon|icon|apple-touch|manifest|robots|sitemap).*)',
      missing: [
        { type: 'header', key: 'next-router-prefetch' },
        { type: 'header', key: 'purpose', value: 'prefetch' },
      ],
    },
  ],
}
