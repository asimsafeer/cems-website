import Link from 'next/link'
import type { Payload, WidgetServerProps } from 'payload'

import { canViewEnquiries, isStaffUser } from '@/access/roles'
import { findMediaUsage } from '@/lib/mediaUsage'

const MAX_ROWS = 25

const link = (path: string) => `/admin/collections/${path}`

/** Enquiries that are saved but whose emails did not go out. Shown to anyone who may read enquiries. */
async function FailedDeliveries({ payload }: { payload: Payload }) {
  const failed = await payload.find({
    collection: 'enquiries',
    where: {
      or: [
        { 'notification.status': { equals: 'failed' } },
        { 'autoReply.status': { equals: 'failed' } },
      ],
    },
    depth: 0,
    limit: MAX_ROWS,
    sort: '-createdAt',
    overrideAccess: true,
    select: { reference: true, name: true, notification: true, autoReply: true },
  })
  const failedApplications = await payload.find({
    collection: 'applications',
    where: { 'delivery.state': { equals: 'failed' } },
    depth: 0,
    limit: MAX_ROWS,
    sort: '-createdAt',
    overrideAccess: true,
    select: { reference: true, name: true, jobTitle: true },
  })
  if (failed.totalDocs === 0 && failedApplications.totalDocs === 0) return null
  return (
    <div>
      {failedApplications.totalDocs > 0 ? (
        <>
          <h3 style={{ margin: '0 0 8px' }}>
            Job applications whose emails did not go out ({failedApplications.totalDocs})
          </h3>
          <ul>
            {failedApplications.docs.map((doc) => (
              <li key={doc.id}>
                <a href={link(`applications/${doc.id}`)}>{doc.reference}</a>, {doc.name}
                {doc.jobTitle ? ` (${doc.jobTitle})` : ''}: the application is saved; read it in the
                admin and answer the applicant yourself
              </li>
            ))}
          </ul>
        </>
      ) : null}
      {failed.totalDocs > 0 ? (
        <>
          <h3 style={{ margin: '0 0 8px' }}>
            Enquiries whose emails did not go out ({failed.totalDocs})
          </h3>
          <p style={{ margin: '0 0 8px' }}>
            The enquiry is saved. The system retries; if it keeps failing, answer the sender
            yourself.
          </p>
          <ul>
            {failed.docs.map((doc) => (
              <li key={doc.id}>
                <a href={link(`enquiries/${doc.id}`)}>{doc.reference}</a>, {doc.name}:{' '}
                {[
                  doc.notification?.status === 'failed' ? 'the team email' : null,
                  doc.autoReply?.status === 'failed' ? 'the auto-reply' : null,
                ]
                  .filter(Boolean)
                  .join(' and ')}{' '}
                not sent
              </li>
            ))}
          </ul>
        </>
      ) : null}
    </div>
  )
}

/**
 * Dashboard widget for editors: what is blocking things from going live. Unredacted documents,
 * images whose rights are not cleared (and where they are used), and figures waiting for CEMS to
 * confirm. Server component; shows nothing to people who are not staff.
 */
export const NeedsAttention = async ({ req }: WidgetServerProps) => {
  const { payload, user } = req
  const reader = canViewEnquiries(user)
  if (!isStaffUser(user)) {
    // Viewers see only the failed deliveries, never the editors' lists.
    return reader ? (
      <section aria-labelledby="needs-attention-title" style={{ display: 'grid', gap: 16 }}>
        <h2 id="needs-attention-title" style={{ margin: 0 }}>
          Needs attention
        </h2>
        <FailedDeliveries payload={payload} />
      </section>
    ) : null
  }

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
      {reader ? <FailedDeliveries payload={payload} /> : null}
    </section>
  )
}
