import 'server-only'

import { after } from 'next/server'
import { headers } from 'next/headers'
import { getPayload } from 'payload'

import config from '@payload-config'

import { getEnv } from '@/env'

import { deliverApplication } from '@/lib/careers/deliver'
import type { ApplicationDeps } from '@/lib/careers/pipeline'
import { getCvStorage } from '@/lib/careers/storage'

import { deliverEnquiry } from './deliver'
import { clientIp } from './guards'
import type { PipelineDeps } from './pipeline'

/** Everything the pipeline needs from the running server, in one place. */
export async function buildApplicationDeps(): Promise<ApplicationDeps> {
  return { ...(await buildDeps()), storage: getCvStorage() }
}

export async function buildDeps(): Promise<PipelineDeps> {
  const env = getEnv()
  const [payload, requestHeaders] = await Promise.all([getPayload({ config }), headers()])
  return {
    payload,
    ip: clientIp(requestHeaders),
    userAgent: requestHeaders.get('user-agent') ?? '',
    salt: env.IP_HASH_SALT,
    formSecret: env.PAYLOAD_SECRET,
    turnstileSecret: env.TURNSTILE_SECRET_KEY,
    afterResponse: (task) => after(task),
    queueRetry: async (id, collection = 'enquiries') => {
      const job = await payload.jobs.queue({
        task: 'sendSubmissionEmails',
        input: { collection, id: String(id) },
      })
      return job.id
    },
    deliver: async (id, jobId, collection = 'enquiries') => {
      if (jobId === null) {
        if (collection === 'applications') await deliverApplication(payload, id)
        else await deliverEnquiry(payload, id)
        return
      }
      await payload.jobs.runByID({ id: jobId })
    },
  }
}
