import config from '@payload-config'
import { getPayload, type Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { findMediaUsage, valuesAtPath } from '@/lib/mediaUsage'

import { ensureBusiness, insertMedia } from '../helpers/fixtures'

describe('valuesAtPath', () => {
  it('reads nested values through arrays', () => {
    const doc = { photos: [{ photo: 1 }, { photo: 2 }, { photo: null }], logo: 7 }
    expect(valuesAtPath(doc, ['photos', 'photo'])).toEqual([1, 2])
    expect(valuesAtPath(doc, ['logo'])).toEqual([7])
    expect(valuesAtPath(doc, ['missing'])).toEqual([])
    expect(valuesAtPath(null, ['a'])).toEqual([])
    expect(valuesAtPath({ a: { b: [{ c: 3 }, { c: 4 }] } }, ['a', 'b', 'c'])).toEqual([3, 4])
  })
})

describe('findMediaUsage (the dashboard widget)', () => {
  const stamp = `usage${Date.now()}`
  let payload: Payload
  const cleanup: (() => Promise<unknown>)[] = []

  beforeAll(async () => {
    payload = await getPayload({ config })
  }, 60_000)
  afterAll(async () => {
    for (const fn of cleanup.reverse()) await fn().catch(() => undefined)
  })

  it('finds where each image is used with a fixed number of queries, and nothing for unused images', async () => {
    const used = await insertMedia(payload, 'needs-clearing', stamp)
    const twice = await insertMedia(payload, 'needs-clearing', stamp)
    const unused = await insertMedia(payload, 'needs-clearing', stamp)
    cleanup.push(used.remove, twice.remove, unused.remove)
    const business = await ensureBusiness(payload, 'om', stamp)
    cleanup.push(business.remove)

    const project = await payload.create({
      collection: 'projects',
      data: {
        title: `${stamp} usage`,
        businesses: [business.id],
        photos: [{ photo: used.id }, { photo: twice.id }, { photo: twice.id }],
        _status: 'draft',
      } as never,
      draft: true,
      overrideAccess: true,
      context: { disableRevalidate: true },
    })
    cleanup.push(() =>
      payload.delete({ collection: 'projects', id: project.id, overrideAccess: true }),
    )

    const usage = await findMediaUsage(payload, [used.id, twice.id, unused.id])
    expect(usage.get(String(used.id))).toEqual([{ label: 'Project photos', count: 1 }])
    expect(usage.get(String(twice.id))).toEqual([{ label: 'Project photos', count: 2 }])
    expect(usage.has(String(unused.id))).toBe(false)
  })

  it('returns an empty map for no images', async () => {
    expect((await findMediaUsage(payload, [])).size).toBe(0)
  })
})
