import { getPayload } from 'payload'

import config from '@payload-config'

import { canViewEnquiries } from '@/access/roles'
import { getCvStorage } from '@/lib/careers/storage'

export const dynamic = 'force-dynamic'

/** Opens an applicant's CV for signed-in admins and viewers: a redirect to a one-minute private link. */
export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const payload = await getPayload({ config })
  const { user } = await payload.auth({ headers: request.headers })
  if (!user || !canViewEnquiries(user)) return new Response('Not allowed', { status: 403 })

  const { id } = await params
  const doc = await payload
    .findByID({ collection: 'applications', id, depth: 0, overrideAccess: true })
    .catch(() => null)
  const key = doc?.cv?.storageKey
  if (!doc || !key) return new Response('Not found', { status: 404 })

  const url = await getCvStorage().presignDownload(key, doc.cv?.filename || 'cv.pdf')
  return new Response(null, {
    status: 307,
    headers: { location: url, 'cache-control': 'no-store' },
  })
}
