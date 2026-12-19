import Link from 'next/link'
import type { WidgetServerProps } from 'payload'

import { isStaffUser } from '@/access/roles'
import { findMediaUsage } from '@/lib/mediaUsage'

const MAX_ROWS = 25

const link = (path: string) => `/admin/collections/${path}`

/**
 * Dashboard widget for editors: what is blocking things from going live. Unredacted documents,
 * images whose rights are not cleared (and where they are used), and figures waiting for CEMS to
 * confirm. Server component; shows nothing to people who are not staff.
 */
export const NeedsAttention = async ({ req }: WidgetServerProps) => {
  const { payload, user } = req
  if (!isStaffUser(user)) return null

  const noYear = { or: [{ year: { exists: false } }] }
  const noClient = { or: [{ client: { exists: false } }, { client: { equals: '' } }] }
  const [documents, images, stats, incomplete, withoutYear, withoutClient] = await Promise.all([
    payload.find({
      collection: 'documents',
      where: { redactionChecked: { not_equals: true } },
      draft: true,
      depth: 0,
      limit: MAX_ROWS,
      sort: 'title',
      overrideAccess: true,
      select: { title: true, _status: true, filename: true },
    }),
    payload.find({
      collection: 'media',
      where: { rights: { equals: 'needs-clearing' } },
      depth: 0,
      limit: MAX_ROWS,
      sort: '-updatedAt',
      overrideAccess: true,
      select: { filename: true, alt: true, clearingOwner: true },
    }),
    payload.findGlobal({ slug: 'stats', depth: 0, overrideAccess: true }),
    payload.find({
      collection: 'projects',
      where: { or: [...noYear.or, ...noClient.or] },
      draft: true,
      depth: 0,
      limit: MAX_ROWS,
      sort: 'title',
      overrideAccess: true,
      select: { title: true, year: true, client: true },
    }),
    payload.count({ collection: 'projects', where: noYear, overrideAccess: true }),
    payload.count({ collection: 'projects', where: noClient, overrideAccess: true }),
  ])

  const usage = await findMediaUsage(
    payload,
    images.docs.map((image) => image.id),
  )
  const pendingStats = (stats.items ?? []).filter((item) => item.needsConfirmation)

  const nothing = documents.totalDocs === 0 && images.totalDocs === 0 && pendingStats.length === 0

  return (
    <section aria-labelledby="needs-attention-title" style={{ display: 'grid', gap: 16 }}>
      <h2 id="needs-attention-title" style={{ margin: 0 }}>
        Needs attention
      </h2>
      {nothing ? (
        <p>
          Nothing is waiting. All documents are redacted, all images are cleared and every figure is
          confirmed.
        </p>
      ) : null}

      {documents.totalDocs > 0 ? (
        <div>
          <h3 style={{ margin: '0 0 8px' }}>
            Documents not yet redaction-checked ({documents.totalDocs})
          </h3>
          <p style={{ margin: '0 0 8px' }}>
            These cannot be published until a reviewer ticks &ldquo;Redaction checked&rdquo; and the
            redacted PDF is attached.
          </p>
          <ul>
            {documents.docs.map((doc) => (
              <li key={doc.id}>
                <a href={link(`documents/${doc.id}`)}>{doc.title}</a>
                {doc.filename ? '' : ' (no file yet)'}
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {images.totalDocs > 0 ? (
        <div>
          <h3 style={{ margin: '0 0 8px' }}>Images that need clearing ({images.totalDocs})</h3>
          <p style={{ margin: '0 0 8px' }}>
            These cannot be used on anything that is published. Replace them, or change their rights
            once cleared.
          </p>
          <ul>
            {images.docs.map((image) => {
              const uses = usage.get(String(image.id)) ?? []
              return (
                <li key={image.id}>
                  <a href={link(`media/${image.id}`)}>{image.filename ?? `Image ${image.id}`}</a>
                  {image.clearingOwner ? `, owner: ${image.clearingOwner}` : ', no owner recorded'}
                  {uses.length > 0
                    ? `. Used in: ${uses.map((use) => `${use.label} (${use.count})`).join(', ')}`
                    : '. Not used anywhere yet'}
                </li>
              )
            })}
          </ul>
        </div>
      ) : null}

      {pendingStats.length > 0 ? (
        <div>
          <h3 style={{ margin: '0 0 8px' }}>
            Figures waiting for CEMS to confirm ({pendingStats.length})
          </h3>
          <ul>
            {pendingStats.map((item) => (
              <li key={item.id ?? item.key}>
                <Link href="/admin/globals/stats">{item.label}</Link>: {item.display}
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {incomplete.totalDocs > 0 ? (
        <div>
          <h3 style={{ margin: '0 0 8px' }}>
            Projects to complete ({withoutYear.totalDocs} without a year, {withoutClient.totalDocs}{' '}
            without a client)
          </h3>
          <p style={{ margin: '0 0 8px' }}>
            Optional, and nothing is blocked. A project with no year is missing from the growth
            chart; a missing client is simply not shown. Showing the first {incomplete.docs.length}.
          </p>
          <ul>
            {incomplete.docs.map((project) => (
              <li key={project.id}>
                <a href={link(`projects/${project.id}`)}>{project.title}</a>:{' '}
                {[
                  typeof project.year === 'number' ? null : 'no year',
                  project.client ? null : 'no client',
                ]
                  .filter(Boolean)
                  .join(', ')}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  )
}
