import { unstable_cache } from 'next/cache'
import { getPayload } from 'payload'

import config from '@payload-config'

import { absoluteUrl } from './site'

export type SitemapEntry = { path: string; lastModified?: string | Date | null }

/** Pages that exist as fixed routes. */
export const STATIC_PATHS = [
  '/',
  '/about',
  '/team',
  '/projects',
  '/careers',
  '/contact',
  '/privacy',
] as const

const COLLECTIONS: { slug: 'businesses' | 'projects' | 'case-studies' | 'pages'; base: string }[] =
  [
    { slug: 'businesses', base: '/businesses' },
    { slug: 'projects', base: '/projects' },
    { slug: 'case-studies', base: '/case-studies' },
    { slug: 'pages', base: '' },
  ]

/** Pure: entries -> unique, sorted-by-input sitemap rows with absolute URLs. */
export function toSitemap(entries: SitemapEntry[]) {
  const seen = new Set<string>()
  const rows: { url: string; lastModified?: Date }[] = []
  for (const entry of entries) {
    const url = absoluteUrl(entry.path)
    if (seen.has(url)) continue
    seen.add(url)
    const date = entry.lastModified ? new Date(entry.lastModified) : undefined
    rows.push({ url, ...(date && !Number.isNaN(date.getTime()) ? { lastModified: date } : {}) })
  }
  return rows
}

async function load(): Promise<SitemapEntry[]> {
  const payload = await getPayload({ config })
  const entries: SitemapEntry[] = STATIC_PATHS.map((path) => ({ path }))
  for (const { slug, base } of COLLECTIONS) {
    const result = await payload.find({
      collection: slug,
      depth: 0,
      limit: 0,
      pagination: false,
      draft: false,
      overrideAccess: true,
      where: { _status: { equals: 'published' } },
      select: { slug: true, updatedAt: true },
    })
    for (const doc of result.docs as { slug?: string | null; updatedAt?: string }[]) {
      if (!doc.slug || (slug === 'pages' && doc.slug === 'home')) continue
      entries.push({ path: `${base}/${doc.slug}`, lastModified: doc.updatedAt })
    }
  }
  return entries
}

export const getSitemapEntries = unstable_cache(load, ['sitemap-entries'], {
  tags: [
    'collection_businesses',
    'collection_projects',
    'collection_case-studies',
    'collection_pages',
    'sitemap',
  ],
  revalidate: 3600,
})
