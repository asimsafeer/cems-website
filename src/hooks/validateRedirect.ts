import type { CollectionBeforeChangeHook } from 'payload'
import { ValidationError } from 'payload'

import { findLoops, normalisePath, type RedirectRow } from '@/lib/redirects'
import { LEGACY_REDIRECTS } from '@/lib/legacyRedirects'

type To = {
  type?: 'reference' | 'custom' | null
  url?: string | null
  reference?: { relationTo: string; value: number | string | { id: number | string } } | null
}

/** The address a redirect row points at, as a path or a full URL; '' when it cannot be told. */
async function targetOf(
  to: To | undefined,
  payload: Parameters<CollectionBeforeChangeHook>[0]['req']['payload'],
): Promise<string> {
  if (to?.type === 'custom') return to.url ?? ''
  const ref = to?.reference
  if (to?.type !== 'reference' || !ref) return ''
  const id = typeof ref.value === 'object' ? ref.value.id : ref.value
  const doc = (await payload
    .findByID({ collection: ref.relationTo as 'pages', id, depth: 0, overrideAccess: true })
    .catch(() => null)) as { slug?: string } | null
  if (!doc?.slug) return ''
  return ref.relationTo === 'pages' ? `/${doc.slug}` : `/${ref.relationTo}/${doc.slug}`
}

/**
 * Refuses a redirect that would loop (to itself, or round a circle with the ones already saved
 * and the fixed old addresses), and one from the home page or a file/admin/API address.
 */
export const validateRedirect: CollectionBeforeChangeHook = async ({ data, originalDoc, req }) => {
  const from = normalisePath(String(data.from ?? ''))
  const fail = (message: string) => {
    throw new ValidationError({
      collection: 'redirects',
      errors: [{ path: 'from', message }],
      req,
    })
  }
  if (from === '/') fail('The home page cannot be redirected.')
  if (/^\/(admin|api|_next)(\/|$)/.test(from))
    fail('Admin, API and system addresses cannot be redirected.')

  const target = await targetOf(data.to as To | undefined, req.payload)
  if (!target) return data
  if (!/^https?:\/\//i.test(target) && !target.startsWith('/')) {
    fail('A custom address must start with / (a page on this site) or https:// (another site).')
  }

  const existing = await req.payload.find({
    collection: 'redirects',
    depth: 0,
    limit: 0,
    pagination: false,
    overrideAccess: true,
  })
  const rows: RedirectRow[] = [...LEGACY_REDIRECTS.map(({ from: f, to }) => ({ from: f, to }))]
  for (const doc of existing.docs as unknown as { id: number | string; from: string; to?: To }[]) {
    if (originalDoc && doc.id === originalDoc.id) continue
    const t = await targetOf(doc.to, req.payload)
    if (doc.from && t) rows.push({ from: doc.from, to: t })
  }
  rows.push({ from, to: target })
  if (findLoops(rows).length > 0) {
    fail('This redirect would create a loop (it leads back to an address that redirects here).')
  }
  return data
}
