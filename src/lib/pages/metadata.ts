import type { Metadata } from 'next'

import type { SeoView } from './shared'

/**
 * Title, description and share image for a page, from the page's SEO fields. Where an editor left
 * one empty it falls back to the page's own heading and intro, so no page ships without them.
 * (The full SEO pass, canonical URLs and structured data, is Phase 9.)
 */
export function pageMetadata(args: {
  seo: SeoView
  siteName: string
  fallbackTitle: string
  fallbackDescription: string
  path: string
}): Metadata {
  const title = args.seo.title || args.fallbackTitle
  const description = args.seo.description || args.fallbackDescription
  const image = args.seo.image
  return {
    title,
    description,
    alternates: { canonical: args.path },
    openGraph: {
      type: 'website',
      title,
      description,
      siteName: args.siteName,
      url: args.path,
      ...(image
        ? { images: [{ url: image.url, width: image.width, height: image.height, alt: image.alt }] }
        : {}),
    },
  }
}
