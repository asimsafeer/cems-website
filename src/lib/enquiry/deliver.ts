import type { Payload } from 'payload'

import type { Business } from '@/payload-types'

import { sendMail } from '@/lib/email/send'
import {
  buildAdminAlert,
  buildAutoReply,
  buildNotification,
  oneLine,
  type SubmissionEmailData,
} from '@/lib/email/templates'

import { ENQUIRY_BUSINESSES, ENQUIRY_TYPES, isBusiness } from './options'
import { resolveInbox } from './routing'

export const MAX_DELIVERY_ATTEMPTS = 3

const label = (list: readonly { label: string; value: string }[], value: string) =>
  list.find((item) => item.value === value)?.label ?? value

const day = (value: string | null | undefined) => (value ? value.slice(0, 10) : '')

export const adminUrl = (collection: string, id: number | string): string =>
  `${process.env.NEXT_PUBLIC_SERVER_URL ?? ''}/admin/collections/${collection}/${id}`

export type DeliveryResult = {
  ok: boolean
  attempts: number
  reason?: string
  reference: string
}

type Statuses = { status?: string | null }

/**
 * Sends whatever has not gone out yet for one enquiry and records the outcome on it. Safe to call
 * again after a failure: a part that was sent is not sent twice.
 */
export async function deliverEnquiry(
  payload: Payload,
  id: number | string,
): Promise<DeliveryResult> {
  const doc = await payload.findByID({
    collection: 'enquiries',
    id,
    depth: 0,
    overrideAccess: true,
  })
  const [settings, contactPage, businesses] = await Promise.all([
    payload.findGlobal({ slug: 'site-settings', depth: 0, overrideAccess: true }),
    payload.findGlobal({ slug: 'contact-page', depth: 0, overrideAccess: true }),
    doc.business === 'unsure'
      ? Promise.resolve({ docs: [] as Business[] })
      : payload.find({
          collection: 'businesses',
          where: { kind: { equals: doc.business } },
          limit: 1,
          depth: 0,
          pagination: false,
          overrideAccess: true,
        }),
  ])
  const business = businesses.docs[0]
  const businessName = isBusiness(doc.business)
    ? (business?.name ?? label(ENQUIRY_BUSINESSES, doc.business))
    : String(doc.business)

  const data: SubmissionEmailData = {
    reference: doc.reference,
    name: doc.name,
    organisation: doc.organisation ?? '',
    email: doc.email,
    phone: doc.phone ?? '',
    business: businessName,
    type: label(ENQUIRY_TYPES, doc.type),
    message: doc.message,
    submittedAt: new Date(doc.createdAt).toISOString(),
    ...(doc.hotel?.checkIn
      ? {
          stay: {
            checkIn: day(doc.hotel.checkIn),
            checkOut: day(doc.hotel.checkOut),
            guests: doc.hotel.guests ?? 0,
            roomType: doc.hotel.roomType ?? '',
            packageName: doc.hotel.package ?? '',
          },
        }
      : {}),
    ...(doc.estimate ? { estimate: doc.estimate } : {}),
  }

  const guidance = (contactPage.guidance ?? []).find((row) => row.business === doc.business)
  const subject = oneLine(guidance?.subject ?? '') || `New enquiry for ${businessName}`
  const inbox = resolveInbox({
    business: doc.business,
    businessEmail: business?.contactEmail,
    mainEmail: settings.email,
    hotelEmail: settings.florid?.email,
  })

  const errors: string[] = []
  const update: Record<string, unknown> = {}

  const notification = (doc.notification ?? {}) as Statuses
  if (notification.status !== 'sent') {
    try {
      const mail = buildNotification(data, {
        subject,
        adminUrl: adminUrl('enquiries', doc.id),
      })
      await sendMail(payload, { ...mail, to: inbox, replyTo: doc.email })
      update.notification = {
        status: 'sent',
        to: inbox,
        sentAt: new Date().toISOString(),
        error: '',
      }
    } catch (error) {
      const reason = error instanceof Error ? error.message : 'unknown error'
      errors.push(`team email: ${reason}`)
      update.notification = { status: 'failed', to: inbox, error: reason }
    }
  }

  const autoReply = (doc.autoReply ?? {}) as Statuses
  if (autoReply.status !== 'sent') {
    try {
      const mail = buildAutoReply(data, {
        businessName,
        wording: contactPage.autoReplyWording?.trim() ?? '',
        siteName: settings.companyName,
      })
      await sendMail(payload, { ...mail, to: doc.email })
      update.autoReply = {
        status: 'sent',
        to: doc.email,
        sentAt: new Date().toISOString(),
        error: '',
      }
    } catch (error) {
      const reason = error instanceof Error ? error.message : 'unknown error'
      errors.push(`auto-reply: ${reason}`)
      update.autoReply = { status: 'failed', to: doc.email, error: reason }
    }
  }

  const attempts = (doc.attempts ?? 0) + 1
  await payload.update({
    collection: 'enquiries',
    id,
    data: { ...update, attempts },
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

/** Tells the admins that delivery gave up. Best effort: a failure here is only logged. */
export async function alertAdmins(
  payload: Payload,
  args: { reference: string; kind: 'enquiry' | 'application'; reason: string; id: number | string },
): Promise<void> {
  try {
    const settings = await payload.findGlobal({
      slug: 'site-settings',
      depth: 0,
      overrideAccess: true,
    })
    const to = settings.adminAlertEmail?.trim() || settings.email
    const mail = buildAdminAlert({
      reference: args.reference,
      kind: args.kind,
      reason: args.reason,
      adminUrl: adminUrl(args.kind === 'enquiry' ? 'enquiries' : 'applications', args.id),
    })
    await sendMail(payload, { ...mail, to })
  } catch (error) {
    console.error('Could not send the delivery alert', error instanceof Error ? error.message : '')
  }
}
