import { unstable_cache } from 'next/cache'
import { getPayload } from 'payload'

import config from '@payload-config'

import type { RedirectRow } from './redirects'
import { LEGACY_REDIRECTS } from './legacyRedirects'

/** Reads the `redirects` collection into plain rows (from, to). */
async function load(): Promise<RedirectRow[]> {
  const payload = await getPayload({ config })
  const { docs } = await payload.find({
    collection: 'redirects',
    depth: 1,
    limit: 0,
    pagination: false,
    overrideAccess: true,
  })
  const rows: RedirectRow[] = []
  for (const doc of docs as unknown as {
    from: string
    to?: {
      type?: 'reference' | 'custom' | null
      url?: string | null
      reference?: { relationTo: string; value: { slug?: string } | string | number } | null
    }
  }[]) {
    const to = doc.to
    let target = ''
    if (to?.type === 'custom' && to.url) target = to.url
    else if (to?.type === 'reference' && to.reference && typeof to.reference.value === 'object') {
      const slug = to.reference.value?.slug
      if (slug)
        target =
          to.reference.relationTo === 'pages' ? `/${slug}` : `/${to.reference.relationTo}/${slug}`
    }
    if (doc.from && target) rows.push({ from: doc.from, to: target })
  }
  return rows
}

/** Cached under the `redirects` tag, which the collection's afterChange hook revalidates. */
export const getRedirectRows = unstable_cache(load, ['redirect-rows'], { tags: ['redirects'] })

/** The old prototype addresses first (they are fixed), then the editors' rows. */
export const getAllRedirectRows = async (): Promise<RedirectRow[]> => [
  ...LEGACY_REDIRECTS.map(({ from, to }) => ({ from, to })),
  ...(await getRedirectRows()),
]
