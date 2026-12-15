/**
 * Where each previewable document lives on the public site. The admin's Preview and Live Preview
 * buttons open `/next/preview?path=...&previewSecret=...`, which enables draft mode and redirects
 * to the page. The pages themselves are built in Phases 4 to 8.
 */

type Sluggable = { slug?: string | null } | null | undefined

const segment = (doc: Sluggable): string | null => (doc?.slug ? encodeURIComponent(doc.slug) : null)

/** Collections with a public detail page, keyed by collection slug. */
export const COLLECTION_PREVIEW_PATHS: Record<string, (doc: Sluggable) => string | null> = {
  businesses: (doc) => (segment(doc) ? `/businesses/${segment(doc)}` : null),
  projects: (doc) => (segment(doc) ? `/projects/${segment(doc)}` : null),
  'case-studies': (doc) => (segment(doc) ? `/case-studies/${segment(doc)}` : null),
}

/** Page globals, keyed by global slug. */
export const GLOBAL_PREVIEW_PATHS: Record<string, string> = {
  home: '/',
  about: '/about',
  'team-page': '/team',
  'contact-page': '/contact',
  'projects-page': '/projects',
  'careers-page': '/careers',
  'privacy-page': '/privacy',
}

/** The preview URL for a public path, or null when there is nothing to preview yet (no slug). */
export function previewUrl(
  path: string | null,
  secret = process.env.PREVIEW_SECRET ?? '',
): string | null {
  if (!path) return null
  const params = new URLSearchParams({ path, previewSecret: secret })
  return `/next/preview?${params.toString()}`
}

export function collectionPreviewUrl(collection: string, doc: Sluggable): string | null {
  const builder = COLLECTION_PREVIEW_PATHS[collection]
  return builder ? previewUrl(builder(doc)) : null
}

export function globalPreviewUrl(global: string): string | null {
  const path = GLOBAL_PREVIEW_PATHS[global]
  return path ? previewUrl(path) : null
}
