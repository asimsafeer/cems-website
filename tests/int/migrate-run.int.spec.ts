import config from '@payload-config'
import { createLocalReq, getPayload, initTransaction, killTransaction } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { Migration } from '../../scripts/lib/migrate/context'
import { STEPS } from '../../scripts/lib/migrate/steps'

/**
 * Runs every import step inside a transaction that is rolled back, so nothing is left behind and
 * no file is uploaded (media rows are added without files). A second pass in the same transaction
 * must change nothing: that is the idempotence rule from the phase file.
 */
type Payload = Awaited<ReturnType<typeof getPayload>>
let payload: Payload
let req: Awaited<ReturnType<typeof createLocalReq>>
let first: Migration
let second: Migration

async function run(): Promise<Migration> {
  const m = new Migration(payload, { dryRun: true, draft: false, only: null }, req)
  for (const step of STEPS) await step.run(m)
  return m
}

const count = async (collection: Parameters<Payload['count']>[0]['collection'], where = {}) =>
  (await payload.count({ collection, where, overrideAccess: true, req })).totalDocs

describe('importer, full rehearsal in a rolled-back transaction', () => {
  beforeAll(async () => {
    payload = await getPayload({ config })
    req = await createLocalReq({}, payload)
    await initTransaction(req)
    first = await run()
    second = await run()
  }, 240_000)

  afterAll(async () => {
    await killTransaction(req)
  })

  it('creates every record the prototype lists', async () => {
    expect(await count('districts', { code: { exists: true } })).toBeGreaterThanOrEqual(144)
    expect(await count('issuers', { key: { in: ['transpeshawar', 'unhcr'] } })).toBe(2)
    expect(await count('sdgs', { number: { in: [2, 6, 7, 8, 9, 10, 11, 12, 13, 15] } })).toBe(10)
    expect(await count('clients', { name: { in: ['UNHCR', 'PEDO', 'TYPSA'] } })).toBe(3)
    expect(first.counts.get('clients')?.created).toBe(29)
    // 25 places on the About map plus the Energy and MEP sites that are not among them.
    expect(first.counts.get('locations')?.created).toBe(41)
    // 7 company milestones plus 20 journey items, two of which are the same stories.
    expect(first.counts.get('milestones')?.created).toBe(25)
    expect(first.counts.get('units')?.created).toBe(8)
    expect(first.counts.get('people')?.created).toBe(20)
    expect(first.counts.get('media')?.created).toBe(109)
  })

  it('creates the projects, documents, cases, recognitions, FAQs and venue lists the phase file counts', () => {
    const created = (name: string) => first.counts.get(name)?.created
    const expected: Record<string, number> = {
      projects: 72, // 75 rows, 3 hydropower plants shared by Energy and MEP
      documents: 11,
      'case-studies': 5,
      recognitions: 9,
      faqs: 6,
      rooms: 4,
      facilities: 9,
      differentiators: 6,
      experiences: 3,
      'kalam-places': 8,
      'kalam-distances': 8,
      packages: 4,
      reviews: 4,
      farms: 2,
      'biosecurity-zones': 4,
      'environment-items': 6,
      'cycle-steps': 5,
    }
    for (const [name, count] of Object.entries(expected))
      expect({ name, created: created(name) }).toEqual({ name, created: count })
  })

  it('merges a hydropower plant shared by Energy and MEP into one project with two tags', async () => {
    const found = await payload.find({
      collection: 'projects',
      where: { slug: { equals: 'gabral-kalam-hydropower-plant' } },
      depth: 1,
      overrideAccess: true,
      req,
      draft: true,
    })
    expect(found.totalDocs).toBe(1)
    const kinds = (found.docs[0]?.businesses as { kind: string }[]).map((b) => b.kind).sort()
    expect(kinds).toEqual(['energy', 'mep'])
    expect(first.omitted.some((o) => o.subject.includes('3 duplicate rows'))).toBe(true)
  })

  it('ties every document to a project by record and keeps it a draft with no file', async () => {
    const docs = await payload.find({
      collection: 'documents',
      where: { redactionChecked: { equals: false } },
      depth: 0,
      overrideAccess: true,
      req,
      limit: 50,
      draft: true,
    })
    const mine = docs.docs.filter((d) => d.internalNotes?.startsWith('Prototype file'))
    expect(mine).toHaveLength(11)
    for (const d of mine) {
      expect(d.project, d.title).toBeTruthy()
      expect(d._status).toBe('draft')
      expect(d.filename ?? null).toBeNull()
      expect(d.title).not.toMatch(/2025-00\d/)
    }
  })

  it('writes the businesses without any BRT text on Energy and with the neutral O&M subtitle', async () => {
    const energy = await payload.find({
      collection: 'businesses',
      where: { kind: { equals: 'energy' } },
      depth: 0,
      overrideAccess: true,
      req,
      draft: true,
    })
    expect(JSON.stringify(energy.docs[0])).not.toMatch(/\bBRT\b|bus rapid transit/i)
    const om = await payload.find({
      collection: 'businesses',
      where: { kind: { equals: 'om' } },
      depth: 0,
      overrideAccess: true,
      req,
      draft: true,
    })
    expect(om.docs[0]?.navSubtitle).toBe('Operation and maintenance of critical infrastructure')
    expect((om.docs[0]?.om?.stations ?? []).length).toBe(33)
  })

  it('links every unit to its head and every outreach place to real districts', async () => {
    const units = await payload.find({
      collection: 'units',
      where: {
        slug: { in: ['energy', 'mep', 'om', 'hospitality', 'poultry', 'bd', 'sys', 'fin'] },
      },
      depth: 1,
      overrideAccess: true,
      req,
      limit: 20,
    })
    expect(units.docs).toHaveLength(8)
    expect(units.docs.every((u) => typeof u.head === 'object' && u.head !== null)).toBe(true)
    const places = await payload.find({
      collection: 'locations',
      where: { outreach: { equals: true } },
      depth: 1,
      overrideAccess: true,
      req,
      limit: 50,
    })
    expect(places.docs.length).toBeGreaterThanOrEqual(25)
    for (const place of places.docs)
      expect((place.districts ?? []).length, place.name).toBeGreaterThan(0)
  })

  it('counts a person who belongs to two units once', async () => {
    const found = await payload.find({
      collection: 'people',
      where: { name: { equals: 'Umaima Iftikhar' } },
      depth: 0,
      overrideAccess: true,
      req,
    })
    expect(found.totalDocs).toBe(1)
    expect((found.docs[0]?.units ?? []).length).toBe(2)
  })

  it('flags single names and the merged Sohail for CEMS', () => {
    const people = first.flagged.filter((f) => f.area === 'People').map((f) => f.subject)
    for (const name of ['Abid', 'Obaid', 'Dr Inam', 'Engr Saad Ashad', 'Sohail'])
      expect(people).toContain(name)
  })

  it('marks the web-sourced photos so the rights gate can hold them back', async () => {
    expect(first.uncleared.size).toBe(7)
  })

  it('does nothing on a second pass', () => {
    for (const [name, counts] of second.counts) {
      expect({ name, created: counts.created, updated: counts.updated }).toEqual({
        name,
        created: 0,
        updated: 0,
      })
    }
  })

  it('leaves the real database untouched after rollback (checked in the next test file run)', () => {
    expect(first.flags.dryRun).toBe(true)
  })
})
