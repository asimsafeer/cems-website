import type { Payload } from 'payload'

import { sendMail } from '@/lib/email/send'
import { buildApplicationAutoReply, buildApplicationNotification } from '@/lib/email/templates'
import { adminUrl, type DeliveryResult } from '@/lib/enquiry/deliver'

/**
 * Sends whatever has not gone out yet for one application: the note to the HR inbox (a link, never
 * the CV) and the confirmation to the applicant. Safe to call again after a failure: a part that
 * was sent is not sent twice.
 */
export async function deliverApplication(
  payload: Payload,
  id: number | string,
): Promise<DeliveryResult> {
  const doc = await payload.findByID({
    collection: 'applications',
    id,
    depth: 0,
    overrideAccess: true,
  })
  const [settings, page] = await Promise.all([
    payload.findGlobal({ slug: 'site-settings', depth: 0, overrideAccess: true }),
    payload.findGlobal({ slug: 'careers-page', depth: 0, overrideAccess: true }),
  ])
  const data = {
    reference: doc.reference,
    name: doc.name,
    email: doc.email,
    phone: doc.phone ?? '',
    jobTitle: doc.jobTitle || 'a general application',
    coverNote: doc.coverNote ?? '',
    cvName: doc.cv?.filename ?? '',
    submittedAt: new Date(doc.createdAt).toISOString(),
  }
  const inbox = settings.hrEmail?.trim() || settings.email
  const errors: string[] = []
  const state = (doc.delivery ?? {}) as {
    notificationSent?: boolean | null
    autoReplySent?: boolean | null
    attempts?: number | null
  }
  const update = { ...state } as Record<string, unknown>

  if (!state.notificationSent) {
    try {
      const mail = buildApplicationNotification(data, {
        adminUrl: adminUrl('applications', doc.id),
      })
      await sendMail(payload, { ...mail, to: inbox, replyTo: doc.email })
      update.notificationSent = true
    } catch (error) {
      errors.push(`team email: ${error instanceof Error ? error.message : 'unknown error'}`)
    }
  }
  if (!state.autoReplySent) {
    try {
      const mail = buildApplicationAutoReply(data, {
        siteName: settings.companyName,
        wording: page.autoReplyWording?.trim() ?? '',
      })
      await sendMail(payload, { ...mail, to: doc.email })
      update.autoReplySent = true
    } catch (error) {
      errors.push(`auto-reply: ${error instanceof Error ? error.message : 'unknown error'}`)
    }
  }

  const attempts = (state.attempts ?? 0) + 1
  await payload.update({
    collection: 'applications',
    id,
    data: {
      delivery: {
        ...update,
        attempts,
        state: errors.length === 0 ? 'sent' : 'failed',
        lastError: errors.join('; '),
      },
    } as never,
    overrideAccess: true,
    context: { disableRevalidate: true },
  })
  return {
    ok: errors.length === 0,
    attempts,
    reference: doc.reference,
    ...(errors.length ? { reason: errors.join('; ') } : {}),
  }
}
