import type { Metadata } from 'next'

import { mediaView, seoView } from '@/lib/pages/shared'
import { pageMetadata } from '@/lib/pages/metadata'

import type { Page, Post } from '../payload-types'

/**
 * Metadata for the Payload template's own collections (pages, posts), which the CEMS site does
 * not use for public content. Same rules as every other page; `noindex` keeps stray ones out of search.
 */
export const generateMeta = async (args: {
  doc: Partial<Page> | Partial<Post> | null
  path?: string
  noindex?: boolean
}): Promise<Metadata> => {
  const { doc } = args
  const seo = seoView(doc?.meta)
  const title = doc?.title || 'CEMS'
  return pageMetadata({
    seo: { ...seo, image: seo.image ?? mediaView(doc?.meta?.image) },
    siteName: 'CEMS',
    fallbackTitle: title,
    fallbackDescription: `${title}: CEMS, an engineering and services group in Pakistan.`,
    path: args.path ?? (doc?.slug ? `/${doc.slug}` : '/'),
    noindex: args.noindex ?? true,
  })
}
