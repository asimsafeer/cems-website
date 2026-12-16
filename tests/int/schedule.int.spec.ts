import config from '@payload-config'
import { sql } from '@payloadcms/db-postgres'
import { getPayload, type Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import type { User } from '@/payload-types'

/**
 * Scheduled publish runs Payload's own `schedulePublish` task: a job that updates the document to
 * `published` as the person who scheduled it. These tests queue that exact job and run the queue
 * (what the daily Vercel cron does), to prove the integrity gates still apply to scheduled publishes.
 */
const stamp = `sched${Date.now()}`
let payload: Payload
let admin: User
const cleanup: (() => Promise<unknown>)[] = []
const later = (fn: () => Promise<unknown>) => cleanup.push(fn)

type Execute = { execute: (query: unknown) => Promise<{ rows: { id: number }[] }> }
const drizzle = () => (payload.db as unknown as { drizzle: Execute }).drizzle

async function media(rights: 'own' | 'needs-clearing'): Promise<number> {
  const result = await drizzle().execute(sql`
    INSERT INTO "media" ("alt", "rights", "filename", "mime_type", "filesize", "updated_at", "created_at")
    VALUES ('Test image', ${rights}, ${`${stamp}-${rights}-${Math.random().toString(36).slice(2)}.png`}, 'image/png', 10, now(), now()) RETURNING "id"`)
  const id = (result.rows[0] as { id: number }).id
  later(() => drizzle().execute(sql`DELETE FROM "media" WHERE "id" = ${id}`))
  return id
}

beforeAll(async () => {
  payload = await getPayload({ config })
  admin = await payload.create({
    collection: 'users',
    data: {
      email: `${stamp}@schedule-test.example`,
      password: 'Correct-Horse-Battery-9',
      roles: ['admin'],
    },
    overrideAccess: true,
  })
  later(() => payload.delete({ collection: 'users', id: admin.id, overrideAccess: true }))
}, 60_000)

afterAll(async () => {
  for (const fn of cleanup.reverse()) await fn().catch(() => undefined)
})

async function draftProject(photo?: number) {
  const logo = await media('own')
  const business = await payload
    .create({
      collection: 'businesses',
      data: {
        kind: 'om',
        name: `${stamp} om ${Math.random()}`,
        shortName: 'om',
        logoLight: logo,
        _status: 'draft',
      } as never,
      draft: true,
      overrideAccess: true,
    })
    .catch(() => null)
  const project = await payload.create({
    collection: 'projects',
    data: {
      title: `${stamp} scheduled ${Math.random()}`,
      businesses: business ? [business.id] : [],
      photos: photo ? [{ photo }] : [],
      _status: 'draft',
    } as never,
    draft: true,
    overrideAccess: true,
  })
  later(() => payload.delete({ collection: 'projects', id: project.id, overrideAccess: true }))
  if (business)
    later(() => payload.delete({ collection: 'businesses', id: business.id, overrideAccess: true }))
  return project
}

async function runScheduled(id: number | string) {
  await payload.jobs.queue({
    task: 'schedulePublish',
    input: {
      type: 'publish',
      doc: { relationTo: 'projects', value: String(id) },
      user: { relationTo: 'users', value: admin.id },
    } as never,
    waitUntil: new Date(Date.now() - 1000),
  })
  await payload.jobs.run()
}

describe('scheduled publish', () => {
  it('publishes a clean draft when the job runs', async () => {
    const project = await draftProject()
    expect(project._status).toBe('draft')
    await runScheduled(project.id)
    const after = await payload.findByID({
      collection: 'projects',
      id: project.id,
      overrideAccess: true,
      depth: 0,
    })
    expect(after._status).toBe('published')
  })

  it('does not publish a draft that uses an image marked needs-clearing', async () => {
    const bad = await media('needs-clearing')
    const project = await draftProject(bad)
    await runScheduled(project.id)
    const after = await payload.findByID({
      collection: 'projects',
      id: project.id,
      overrideAccess: true,
      depth: 0,
    })
    expect(after._status).toBe('draft')
  })
})
