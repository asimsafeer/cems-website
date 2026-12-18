import { getPayload } from 'payload'

import config from '@payload-config'

/**
 * Serves a published, redaction-checked document as a download. The file itself sits on the public
 * storage domain, where the browser would ignore the `download` hint (another origin), so this route
 * (same origin) streams it with `Content-Disposition: attachment`. It checks the record on every
 * request: an unpublished or unchecked document is a 404 here whatever its file address is.
 */
export const dynamic = 'force-dynamic'

const slugify = (value: string) =>
  value
    .normalize('NFD')
    .replace(/\p{M}+/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80) || 'document'

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
): Promise<Response> {
  const { id } = await params
  const numeric = Number(id)
  if (!Number.isInteger(numeric) || numeric < 1) return new Response('Not found', { status: 404 })

  const payload = await getPayload({ config })
  const doc = await payload
    .findByID({ collection: 'documents', id: numeric, depth: 0, overrideAccess: false })
    .catch(() => null)
  if (!doc || doc._status !== 'published' || !doc.redactionChecked || !doc.url || !doc.filename) {
    return new Response('Not found', { status: 404 })
  }

  const origin = process.env.NEXT_PUBLIC_SERVER_URL ?? 'http://localhost:3000'
  const source = doc.url.startsWith('/') ? `${origin}${doc.url}` : doc.url
  const upstream = await fetch(source).catch(() => null)
  if (!upstream?.ok || !upstream.body) return new Response('Not found', { status: 404 })

  return new Response(upstream.body, {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="${slugify(doc.title)}.pdf"`,
      'Cache-Control': 'public, max-age=300, s-maxage=300',
      'X-Content-Type-Options': 'nosniff',
    },
  })
}
