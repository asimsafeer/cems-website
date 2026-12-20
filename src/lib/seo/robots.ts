import type { MetadataRoute } from 'next'

import { absoluteUrl } from './site'

/** Paths no crawler needs: the admin, the API, preview and tooling routes. */
export const DISALLOWED = [
  '/admin',
  '/api',
  '/next/',
  '/_components',
  '/exports/',
  '/documents/',
  '/suggest',
]

export function buildRobots(indexable: boolean): MetadataRoute.Robots {
  if (!indexable) return { rules: [{ userAgent: '*', disallow: '/' }] }
  return {
    rules: [{ userAgent: '*', allow: '/', disallow: DISALLOWED }],
    sitemap: absoluteUrl('/sitemap.xml'),
  }
}
