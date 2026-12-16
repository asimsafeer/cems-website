import config from '@payload-config'
import { sql } from '@payloadcms/db-postgres'
import { getPayload, type Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import type { User } from '@/payload-types'

const STRONG = 'Correct-Horse-Battery-9'
const stamp = `t${Date.now()}`

let payload: Payload
let admin: User
let editor: User

/** Validation errors carry the editor-facing messages in `data.errors`; the top-level message is generic. */
const messageOf = (error: unknown): string =>
  `${(error as Error | undefined)?.message ?? ''} ${JSON.stringify((error as { data?: unknown } | undefined)?.data ?? '')}`

async function expectRejection(promise: Promise<unknown>, pattern?: RegExp): Promise<void> {
  const error = await promise.then(
    () => null,
    (caught: unknown) => caught ?? new Error('rejected'),
  )
  expect(error, 'expected the operation to be rejected').not.toBeNull()
  if (pattern) expect(messageOf(error)).toMatch(pattern)
}

const idOf = (value: unknown) =>
  typeof value === 'object' && value !== null ? (value as { id: unknown }).id : value

const cleanup: (() => Promise<unknown>)[] = []
const later = (fn: () => Promise<unknown>) => cleanup.push(fn)

type Execute = { execute: (query: unknown) => Promise<{ rows: { id: number }[] }> }
const drizzle = () => (payload.db as unknown as { drizzle: Execute }).drizzle

/** Media needs a file in storage; these tests only need rows, so insert them directly. */
async function media(rights: 'own' | 'needs-clearing'): Promise<number> {
  const result = await drizzle().execute(sql`
    INSERT INTO "media" ("alt", "rights", "filename", "mime_type", "filesize", "updated_at", "created_at")
    VALUES ('Test image', ${rights}, ${`${stamp}-${rights}-${Math.random()}.png`}, 'image/png', 10, now(), now())
    RETURNING "id"`)
  const id = (result.rows[0] as { id: number }).id
  later(() => drizzle().execute(sql`DELETE FROM "media" WHERE "id" = ${id}`))
  return id
}

async function business(kind: 'energy' | 'om' | 'mep') {
  const logo = await media('own')
  const doc = await payload.create({
    collection: 'businesses',
    data: {
      kind,
      name: `${stamp} ${kind}`,
      shortName: kind,
      logoLight: logo,
      _status: 'published',
    } as never,
    overrideAccess: true,
  })
  later(() => payload.delete({ collection: 'businesses', id: doc.id, overrideAccess: true }))
  return doc
}

const project = (data: Record<string, unknown>, extra: Record<string, unknown> = {}) =>
  payload.create({
    collection: 'projects',
    data: { _status: 'published', title: `${stamp} ${Math.random()}`, ...data } as never,
    overrideAccess: true,
    ...extra,
  })

async function user(name: string, roles: ('admin' | 'editor')[]): Promise<User> {
  const doc = await payload.create({
    collection: 'users',
    data: { email: `${stamp}-${name}@collections-test.example`, password: STRONG, roles },
    overrideAccess: true,
  })
  later(() => payload.delete({ collection: 'users', id: doc.id, overrideAccess: true }))
  return doc
}

let energy: Awaited<ReturnType<typeof business>>
let om: Awaited<ReturnType<typeof business>>

beforeAll(async () => {
  payload = await getPayload({ config })
  // The first user ever created is forced to admin; create a spare so the roles below are honoured.
  admin = await user('admin', ['admin'])
  editor = await user('editor', ['editor'])
  energy = await business('energy')
  om = await business('om')
}, 60_000)

afterAll(async () => {
  for (const fn of cleanup.reverse()) await fn().catch(() => undefined)
})

describe('content rules on real documents', () => {
  it('rejects a contract value in a project title', async () => {
    await expectRejection(
      project({ title: `${stamp} PKR 12 million bridge`, businesses: [energy.id] }),
    )
  })

  it('rejects BRT text on an Energy project but allows it on O&M', async () => {
    const scope = (text: string) => ({
      root: { type: 'root', children: [{ type: 'paragraph', children: [{ type: 'text', text }] }] },
    })
    await expectRejection(
      project({ businesses: [energy.id], scope: scope('We supported the BRT generators') }),
    )
    const ok = await project({
      businesses: [om.id],
      scope: scope('We supported the BRT generators'),
    })
    later(() => payload.delete({ collection: 'projects', id: ok.id, overrideAccess: true }))
    expect(ok.id).toBeTruthy()
  })

  it('lets only an admin override the rules, and records who', async () => {
    const overridden = { active: true, note: 'Place name "Rs. 5 Road" is not money.' }
    await expectRejection(
      project(
        { title: `${stamp} Rs. 5 Road upgrade`, businesses: [om.id], ruleOverride: overridden },
        { user: editor, overrideAccess: false },
      ),
    )

    const doc = await project(
      { title: `${stamp} Rs. 5 Road upgrade`, businesses: [om.id], ruleOverride: overridden },
      { user: admin, overrideAccess: false },
    )
    later(() => payload.delete({ collection: 'projects', id: doc.id, overrideAccess: true }))
    const stored = await payload.findByID({
      collection: 'projects',
      id: doc.id,
      overrideAccess: true,
      depth: 0,
    })
    expect(stored.ruleOverride?.active).toBe(true)
    expect(idOf(stored.ruleOverride?.by)).toBe(admin.id)
    expect(stored.ruleOverride?.at).toBeTruthy()
  })

  it('requires an audit note with the override', async () => {
    await expectRejection(
      project(
        {
          title: `${stamp} Rs. 7 Road`,
          businesses: [om.id],
          ruleOverride: { active: true, note: '' },
        },
        { user: admin, overrideAccess: false },
      ),
      /audit note/i,
    )
  })
})

describe('project rules', () => {
  it('year is optional and bounded; a business is required; flagship needs a figure or scope', async () => {
    await expectRejection(project({ businesses: [om.id], year: 2014 }))
    await expectRejection(project({ businesses: [om.id], year: 2099 }))
    await expectRejection(project({ businesses: [] }))
    await expectRejection(project({ businesses: [om.id], flagship: true }))
    const ok = await project({
      businesses: [om.id],
      year: 2024,
      flagship: true,
      figure: { value: '599', suffix: ' MW' },
    })
    later(() => payload.delete({ collection: 'projects', id: ok.id, overrideAccess: true }))
    const noYear = await project({ businesses: [om.id] })
    later(() => payload.delete({ collection: 'projects', id: noYear.id, overrideAccess: true }))
    expect(noYear.year ?? null).toBeNull()
  })

  it('keeps slugs unique', async () => {
    const title = `${stamp} Same title`
    const first = await project({ title, businesses: [om.id] })
    later(() => payload.delete({ collection: 'projects', id: first.id, overrideAccess: true }))
    await expectRejection(project({ title, businesses: [om.id] }))
  })

  it('does not let a project be deleted while a document or case study uses it', async () => {
    const p = await project({ businesses: [om.id] })
    const d = await payload.create({
      collection: 'documents',
      data: { title: `${stamp} doc`, project: p.id, type: 'certificate', _status: 'draft' },
      draft: true,
      overrideAccess: true,
    })
    await expectRejection(
      payload.delete({ collection: 'projects', id: p.id, overrideAccess: true }),
      /1 document still use this/,
    )
    await payload.delete({ collection: 'documents', id: d.id, overrideAccess: true })
    await payload.delete({ collection: 'projects', id: p.id, overrideAccess: true })
  })
})

describe('media rights gate on real documents', () => {
  it('blocks publishing with a needs-clearing image, names the field, allows drafts and cleared images', async () => {
    const bad = await media('needs-clearing')
    const good = await media('own')
    await expectRejection(project({ businesses: [om.id], photos: [{ photo: bad }] }))

    const draft = await project(
      { businesses: [om.id], photos: [{ photo: bad }], _status: 'draft' },
      { draft: true },
    )
    later(() => payload.delete({ collection: 'projects', id: draft.id, overrideAccess: true }))
    await expectRejection(
      payload.update({
        collection: 'projects',
        id: draft.id,
        data: { _status: 'published' },
        overrideAccess: true,
      }),
    )

    const ok = await project({ businesses: [om.id], photos: [{ photo: good }] })
    later(() => payload.delete({ collection: 'projects', id: ok.id, overrideAccess: true }))
    expect(ok.id).toBeTruthy()
  })
})

describe('documents and the redaction gate', () => {
  it('imports metadata without a file, refuses to publish unreviewed, records the reviewer', async () => {
    const p = await project({ businesses: [om.id] })
    later(() => payload.delete({ collection: 'projects', id: p.id, overrideAccess: true }))
    const doc = await payload.create({
      collection: 'documents',
      data: { title: `${stamp} Work order`, project: p.id, type: 'work-order' },
      draft: true,
      overrideAccess: true,
    })
    later(() => payload.delete({ collection: 'documents', id: doc.id, overrideAccess: true }))
    expect(doc.redactionChecked).toBe(false)

    await expectRejection(
      payload.update({
        collection: 'documents',
        id: doc.id,
        data: { _status: 'published' },
        overrideAccess: true,
      }),
      /Redaction checked/,
    )

    const checked = await payload.update({
      collection: 'documents',
      id: doc.id,
      data: { redactionChecked: true, redactionCheckedBy: editor.id },
      draft: true,
      user: admin,
      overrideAccess: false,
    })
    expect(idOf(checked.redactionCheckedBy)).toBe(admin.id)
    expect(checked.redactionCheckedAt).toBeTruthy()

    // Reviewed, but there is still no PDF: cannot publish.
    await expectRejection(
      payload.update({
        collection: 'documents',
        id: doc.id,
        data: { _status: 'published' },
        overrideAccess: true,
      }),
      /Attach the redacted PDF/,
    )
  })

  it('hides unpublished documents from the public', async () => {
    const result = await payload.find({
      collection: 'documents',
      where: { title: { contains: stamp } },
      overrideAccess: false,
    })
    expect(result.docs).toEqual([])
  })
})

describe('consent rules', () => {
  it('requires consent for a person with a photo or quote', async () => {
    const photo = await media('own')
    await expectRejection(
      payload.create({
        collection: 'people',
        data: { name: `${stamp} A`, photo, consentToPublish: false, _status: 'published' },
        overrideAccess: true,
      }),
    )
    const ok = await payload.create({
      collection: 'people',
      data: { name: `${stamp} B`, photo, consentToPublish: true, _status: 'published' },
      overrideAccess: true,
    })
    later(() => payload.delete({ collection: 'people', id: ok.id, overrideAccess: true }))
    const plain = await payload.create({
      collection: 'people',
      data: { name: `${stamp} C`, _status: 'published' },
      overrideAccess: true,
    })
    later(() => payload.delete({ collection: 'people', id: plain.id, overrideAccess: true }))
    expect(plain.id).toBeTruthy()
  })

  it('requires written consent to publish a review', async () => {
    await expectRejection(
      payload.create({
        collection: 'reviews',
        data: { quote: 'Great', name: `${stamp} guest`, consentGiven: false, _status: 'published' },
        overrideAccess: true,
      }),
      /consent/i,
    )
    const ok = await payload.create({
      collection: 'reviews',
      data: { quote: 'Great', name: `${stamp} guest`, consentGiven: true, _status: 'published' },
      overrideAccess: true,
    })
    later(() => payload.delete({ collection: 'reviews', id: ok.id, overrideAccess: true }))
    expect(ok.id).toBeTruthy()
  })
})

describe('locations and districts', () => {
  const district = async (code: string) => {
    const doc = await payload.create({
      collection: 'districts',
      data: {
        name: code,
        code: `${stamp}-${code}`,
        province: 'kp',
        centroidX: 1,
        centroidY: 2,
        path: 'm 1,2 3,4 z',
      },
      overrideAccess: true,
    })
    later(() =>
      payload
        .delete({ collection: 'districts', id: doc.id, overrideAccess: true })
        .catch(() => undefined),
    )
    return doc
  }

  it('rejects a district id that does not exist, and a malformed shape', async () => {
    await expectRejection(
      payload.create({
        collection: 'locations',
        data: { name: `${stamp} ghost`, province: 'kp', districts: [999_999_999] },
        overrideAccess: true,
      }),
      /no longer exists/,
    )
    await expectRejection(
      payload.create({
        collection: 'districts',
        data: {
          name: 'x',
          code: `${stamp}-bad`,
          province: 'kp',
          centroidX: 1,
          centroidY: 2,
          path: 'M 1,2 C 3,4 5,6 7,8',
        },
        overrideAccess: true,
      }),
    )
  })

  it('treats places outside Pakistan as districtless but needing a country', async () => {
    await expectRejection(
      payload.create({
        collection: 'locations',
        data: { name: `${stamp} abroad`, abroad: true },
        overrideAccess: true,
      }),
      /country/i,
    )
    const ok = await payload.create({
      collection: 'locations',
      data: { name: `${stamp} abroad`, abroad: true, country: 'Oman' },
      overrideAccess: true,
    })
    later(() => payload.delete({ collection: 'locations', id: ok.id, overrideAccess: true }))
    expect(ok.id).toBeTruthy()
  })

  it('blocks deleting a district a location uses, and allows it once unused', async () => {
    const d = await district('a')
    const loc = await payload.create({
      collection: 'locations',
      data: { name: `${stamp} place`, province: 'kp', districts: [d.id] },
      overrideAccess: true,
    })
    await expectRejection(
      payload.delete({ collection: 'districts', id: d.id, overrideAccess: true }),
      /1 location still use this/,
    )
    await payload.delete({ collection: 'locations', id: loc.id, overrideAccess: true })
    await payload.delete({ collection: 'districts', id: d.id, overrideAccess: true })
  })
})

describe('deleting a related document', () => {
  it('leaves lists working: a unit whose head was deleted still loads, with no head', async () => {
    const head = await payload.create({
      collection: 'people',
      data: { name: `${stamp} head`, _status: 'published' },
      overrideAccess: true,
    })
    const unit = await payload.create({
      collection: 'units',
      data: {
        name: `${stamp} unit`,
        shortName: 'U',
        slug: `${stamp}-unit`,
        group: 'corp',
        head: head.id,
      },
      overrideAccess: true,
    })
    later(() => payload.delete({ collection: 'units', id: unit.id, overrideAccess: true }))
    await payload.delete({ collection: 'people', id: head.id, overrideAccess: true })

    const list = await payload.find({
      collection: 'units',
      where: { name: { contains: stamp } },
      depth: 1,
      overrideAccess: false,
    })
    expect(list.docs).toHaveLength(1)
    expect(list.docs[0]?.head ?? null).toBeNull()
  })
})

describe('server-only collections', () => {
  it('cannot be created through the API, even by an admin', async () => {
    await expectRejection(
      payload.create({
        collection: 'enquiries',
        data: {
          name: 'A',
          email: 'a@example.test',
          business: 'energy',
          type: 'project',
          message: 'Hello there',
          consent: { given: true, at: new Date().toISOString() },
        } as never,
        user: admin,
        overrideAccess: false,
      }),
    )
  })
})
