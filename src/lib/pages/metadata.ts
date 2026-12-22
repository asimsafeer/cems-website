import type { Metadata } from 'next'

import { DESCRIPTION_MIN, absoluteUrl, isIndexable } from '@/lib/seo/site'
import { pageDescription, pageTitle } from '@/lib/seo/text'

import type { SeoView } from './shared'

/** The generated 1200x630 brand card (src/app/og/route.tsx), used when a page has no share image. */
export const DEFAULT_OG_IMAGE = { url: '/og', width: 1200, height: 630, alt: 'CEMS' }

/**
 * Title, description, canonical URL, Open Graph and Twitter cards for a page, from the page's SEO
 * fields. Where an editor left one empty it falls back to the page's own heading and intro, so no
 * page ships without them. Titles read `Page | CEMS`; descriptions are kept within 160 characters.
 * Non-production deployments, and pages that ask for it, are `noindex`.
 */
export function pageMetadata(args: {
  seo: SeoView
  siteName: string
  fallbackTitle: string
  fallbackDescription: string
  path: string
  /** Keep this page out of search results (utility pages). */
  noindex?: boolean
}): Metadata {
  const title = pageTitle(args.seo.title || args.fallbackTitle, { home: args.path === '/' })
  // A very short intro would be too thin for a search snippet: say who is speaking.
  const base = (args.seo.description || args.fallbackDescription).trim()
  const description = pageDescription(
    base.length < DESCRIPTION_MIN
      ? `${base.replace(/[.\s]*$/, '')}. ${args.siteName}: engineering, energy, hospitality and poultry in Pakistan.`
      : base,
  )
  const image = args.seo.image
    ? {
        url: args.seo.image.url,
        width: args.seo.image.width,
        height: args.seo.image.height,
        alt: args.seo.image.alt,
      }
    : DEFAULT_OG_IMAGE
  const index = isIndexable() && !args.noindex
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: absoluteUrl(args.path) },
    robots: index ? { index: true, follow: true } : { index: false, follow: false },
    openGraph: {
      type: 'website',
      locale: 'en_GB',
      title,
      description,
      siteName: args.siteName,
      url: absoluteUrl(args.path),
      images: [image],
    },
    twitter: { card: 'summary_large_image', title, description, images: [image.url] },
  }
}
