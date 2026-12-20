import type { MetadataRoute } from 'next'

import { isIndexable } from '@/lib/seo/site'
import { getSitemapEntries, toSitemap } from '@/lib/seo/sitemap'

// Built from published content on request, then cached and refreshed by the collection tags.
export const dynamic = 'force-dynamic'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (!isIndexable()) return []
  return toSitemap(await getSitemapEntries())
}
