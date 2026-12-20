import type { TaskConfig } from 'payload'

import { deliverApplication } from '@/lib/careers/deliver'
import { purgeOldApplications } from '@/lib/careers/purge'
import { rateLimitTable } from '@/lib/rate-limit'
import { MAX_DELIVERY_ATTEMPTS, alertAdmins, deliverEnquiry } from '@/lib/enquiry/deliver'

/**
 * Retries the emails of a saved enquiry. The first attempt runs right after the form is sent;
 * this task covers failures: up to three tries with growing gaps, then an alert to the admins.
 * Vercel Cron triggers the queue (vercel.json): a daily cron on the Hobby plan, so retries within
 * minutes need the Pro plan (docs/phase8-forms.md).
 */
export const sendSubmissionEmails: TaskConfig<'sendSubmissionEmails'> = {
  slug: 'sendSubmissionEmails',
  retries: { attempts: MAX_DELIVERY_ATTEMPTS, backoff: { type: 'exponential', delay: 60_000 } },
  inputSchema: [
    { name: 'collection', type: 'text', required: true },
    { name: 'id', type: 'text', required: true },
  ],
  outputSchema: [{ name: 'state', type: 'text' }],
  handler: async ({ input, req }) => {
    if (input.collection !== 'enquiries' && input.collection !== 'applications')
      return { output: { state: 'unsupported' } }
    const kind = input.collection === 'applications' ? 'application' : 'enquiry'
    const result =
      kind === 'application'
        ? await deliverApplication(req.payload, input.id)
        : await deliverEnquiry(req.payload, input.id)
    if (result.ok) return { output: { state: 'sent' } }
    if (result.attempts < MAX_DELIVERY_ATTEMPTS) throw new Error(result.reason ?? 'delivery failed')
    await alertAdmins(req.payload, {
      reference: result.reference,
      kind,
      reason: result.reason ?? 'unknown',
      id: input.id,
    })
    return { output: { state: 'gave-up' } }
  },
}

/** Deletes enquiries and applications (with their CV files) older than the retention period, abandoned CV uploads, and expired rate-limit counters. */
export const purgeOldSubmissions: TaskConfig<'purgeOldSubmissions'> = {
  slug: 'purgeOldSubmissions',
  schedule: [{ cron: '0 3 * * *', queue: 'default' }],
  outputSchema: [{ name: 'deleted', type: 'number' }],
  handler: async ({ req }) => {
    const { payload } = req
    const settings = await payload.findGlobal({
      slug: 'site-settings',
      depth: 0,
      overrideAccess: true,
    })
    const months = settings.retentionMonths ?? 24
    const cutoff = new Date()
    cutoff.setMonth(cutoff.getMonth() - months)
    const removed = await payload.delete({
      collection: 'enquiries',
      where: { createdAt: { less_than: cutoff.toISOString() } },
      overrideAccess: true,
      context: { disableRevalidate: true },
    })
    await rateLimitTable.purgeExpired(payload)
    const applications = await purgeOldApplications(payload, cutoff)
    return { output: { deleted: removed.docs.length + applications } }
  },
}
