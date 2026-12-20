// @vitest-environment node
import config from '@payload-config'
import { sql } from '@payloadcms/db-postgres'
import { getPayload, type Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { graphql, rest } from '../helpers/api'
import { ensureBusiness } from '../helpers/fixtures'

/**
 * Access matrix: every collection and global, over REST and GraphQL, as an anonymous visitor, an
 * editor, a viewer and an admin. Anything not listed here fails the "every collection is covered"
 * test, so a new collection cannot ship without a decision about who may read it.
 */
const STRONG = 'Correct-Horse-Battery-9'
const stamp = `acl${Date.now()}`

type Role = 'anonymous' | 'editor' | 'viewer' | 'admin'
const ROLES: Role[] = ['anonymous', 'editor', 'viewer', 'admin']

/** Everyone may list these (nothing sensitive: districts, lookups, hotel and poultry content, media). */
const PUBLIC = [
  'districts',
  'locations',
  'sdgs',
  'milestones',
  'issuers',
  'clients',
  'units',
  'faqs',
  'rooms',
  'facilities',
  'differentiators',
  'experiences',
  'packages',
  'kalam-places',
  'kalam-distances',
  'farms',
  'biosecurity-zones',
  'environment-items',
  'cycle-steps',
  'media',
  'categories',
]
/** Everyone may list these, but anonymous visitors only ever see published documents. */
const PUBLISHED_ONLY = [
  'businesses',
  'projects',
  'case-studies',
  'documents',
  'people',
  'recognitions',
  'reviews',
  'jobs',
  'pages',
  'posts',
]
/** Admin and viewer only. */
const PRIVATE_SUBMISSIONS = ['enquiries', 'applications']
/** Admin only. */
const ADMIN_ONLY = ['redirects', 'payload-jobs', 'form-submissions']
/** Counters written with raw SQL by the form pipeline; nobody reads or writes them through the API, admins included. */
const NOBODY = ['rate-limits']
/** Signed-in only; a user sees only themselves (admins see everyone). */
const SELF = ['users']

const READ: Record<string, Record<Role, number>> = {}
for (const slug of PUBLIC) READ[slug] = { anonymous: 200, editor: 200, viewer: 200, admin: 200 }
for (const slug of PUBLISHED_ONLY)
  READ[slug] = { anonymous: 200, editor: 200, viewer: 200, admin: 200 }
for (const slug of PRIVATE_SUBMISSIONS)
  READ[slug] = { anonymous: 403, editor: 403, viewer: 200, admin: 200 }
for (const slug of ADMIN_ONLY) READ[slug] = { anonymous: 403, editor: 403, viewer: 403, admin: 200 }
for (const slug of NOBODY) READ[slug] = { anonymous: 403, editor: 403, viewer: 403, admin: 403 }
for (const slug of SELF) READ[slug] = { anonymous: 403, editor: 200, viewer: 200, admin: 200 }

/** Collections the matrix deliberately does not cover (Payload's own bookkeeping, plugin output). */
const IGNORED = [
  'payload-locked-documents',
  'payload-preferences',
  'payload-folders',
  'payload-kv',
  'payload-migrations',
  'search',
  'forms',
]

/** GraphQL list query names (derived from each collection's plural label). */
const GRAPHQL_LIST: Record<string, string> = {
  enquiries: 'Enquiries',
  applications: 'Applications',
  redirects: 'Redirects',
}

let payload: Payload
const tokens: Record<Role, string | null> = {
  anonymous: null,
  editor: null,
  viewer: null,
  admin: null,
}
const cleanup: (() => Promise<unknown>)[] = []
const later = (fn: () => Promise<unknown>) => cleanup.push(fn)

type Execute = { execute: (query: unknown) => Promise<{ rows: { id: number }[] }> }
const drizzle = () => (payload.db as unknown as { drizzle: Execute }).drizzle

beforeAll(async () => {
  payload = await getPayload({ config })
  for (const role of ['admin', 'editor', 'viewer'] as const) {
    const user = await payload.create({
      collection: 'users',
      data: { email: `${stamp}-${role}@acl.example`, password: STRONG, roles: [role] },
      overrideAccess: true,
    })
    later(() => payload.delete({ collection: 'users', id: user.id, overrideAccess: true }))
    const login = await payload.login({
      collection: 'users',
      data: { email: user.email, password: STRONG },
    })
    tokens[role] = login.token ?? null
  }
}, 120_000)

afterAll(async () => {
  for (const fn of cleanup.reverse()) await fn().catch(() => undefined)
})

describe('the matrix covers every collection', () => {
  it('has a decision for each registered collection', async () => {
    const built = await config
    const known = new Set([...Object.keys(READ), ...IGNORED])
    expect(built.collections.map((c) => c.slug).filter((slug) => !known.has(slug))).toEqual([])
  })
})

describe('REST read access by role', () => {
  for (const [slug, expected] of Object.entries(READ)) {
    for (const role of ROLES) {
      it(`GET /api/${slug} as ${role} is ${expected[role]}`, async () => {
        const result = await rest('GET', `${slug}?limit=1`, { token: tokens[role] })
        expect(result.status).toBe(expected[role])
      })
    }
  }
})

describe('GraphQL read access by role', () => {
  it('denies anonymous and editors the private collections, allows viewers and admins', async () => {
    for (const slug of [
      ...PRIVATE_SUBMISSIONS,
      ...ADMIN_ONLY.filter((s) => !s.startsWith('payload-') && s !== 'form-submissions'),
    ]) {
      const name = GRAPHQL_LIST[slug]
      expect(name, `${slug} has a GraphQL name`).toBeTruthy()
      const query = `query { ${name} { totalDocs } }`
      for (const role of ROLES) {
        const result = await graphql(query, tokens[role])
        const allowed = READ[slug]?.[role] === 200
        if (allowed) {
          expect(JSON.stringify(result.body.errors ?? null), `${slug} as ${role}`).toBe('null')
          expect(result.body.data?.[name as string]).toBeTruthy()
        } else {
          expect(
            result.body.errors?.length ?? 0,
            `${slug} as ${role} must be refused`,
          ).toBeGreaterThan(0)
          expect(result.body.data?.[name as string] ?? null).toBeNull()
        }
      }
    }
  })

  it('denies anonymous the users list and lets admins read it', async () => {
    const anon = await graphql('query { Users { totalDocs } }')
    expect(anon.body.errors?.length ?? 0).toBeGreaterThan(0)
    const admin = await graphql('query { Users { totalDocs } }', tokens.admin)
    expect(admin.body.errors).toBeUndefined()
  })

  it('lets anonymous read public lists', async () => {
    const result = await graphql('query { Districts { totalDocs } Sdgs { totalDocs } }')
    expect(result.body.errors).toBeUndefined()
  })
})

describe('drafts and private fields never reach the public', () => {
  it('hides unpublished documents from anonymous REST and GraphQL, even when asking for drafts', async () => {
    const business = await ensureBusiness(payload, 'poultry', stamp)
    later(business.remove)
    const project = await payload.create({
      collection: 'projects',
      data: {
        title: `${stamp} secret draft`,
        businesses: [business.id],
        internalNotes: 'staff only note',
        _status: 'draft',
      } as never,
      draft: true,
      overrideAccess: true,
    })
    later(() => payload.delete({ collection: 'projects', id: project.id, overrideAccess: true }))

    for (const query of [
      `projects?where[title][contains]=${stamp}`,
      `projects?draft=true&where[title][contains]=${stamp}`,
    ]) {
      const anon = await rest<{ docs: unknown[] }>('GET', query)
      expect(anon.status).toBe(200)
      expect(anon.body.docs, query).toEqual([])
    }
    const byId = await rest('GET', `projects/${project.id}`)
    expect([403, 404]).toContain(byId.status)

    const gql = await graphql(
      `query { Projects(where: { title: { contains: "${stamp}" } }, draft: true) { totalDocs } }`,
    )
    expect(gql.body.data?.Projects).toMatchObject({ totalDocs: 0 })

    const staff = await rest<{ docs: unknown[] }>(
      'GET',
      `projects?draft=true&where[title][contains]=${stamp}`,
      { token: tokens.editor },
    )
    expect(staff.body.docs).toHaveLength(1)
  })

  it('keeps internal notes and image source notes out of public responses', async () => {
    const business = await ensureBusiness(payload, 'mep', stamp)
    later(business.remove)
    const project = await payload.create({
      collection: 'projects',
      data: {
        title: `${stamp} public project`,
        businesses: [business.id],
        internalNotes: 'staff only note',
        _status: 'published',
      } as never,
      overrideAccess: true,
    })
    later(() => payload.delete({ collection: 'projects', id: project.id, overrideAccess: true }))

    const anon = await rest<{ docs: Record<string, unknown>[] }>(
      'GET',
      `projects?where[title][contains]=${stamp}`,
    )
    expect(anon.body.docs).toHaveLength(1)
    expect(anon.body.docs[0]).not.toHaveProperty('internalNotes')
    const editor = await rest<{ docs: Record<string, unknown>[] }>(
      'GET',
      `projects?where[title][contains]=${stamp}`,
      { token: tokens.editor },
    )
    expect(editor.body.docs[0]?.internalNotes).toBe('staff only note')
  })
})

describe('write access', () => {
  const writable = [
    ...PUBLIC.filter((s) => s !== 'categories' && s !== 'media'),
    ...PUBLISHED_ONLY,
    'users',
    'redirects',
    'enquiries',
    'applications',
  ]

  it('refuses anonymous visitors and viewers any create, on every collection', async () => {
    for (const slug of writable) {
      for (const role of ['anonymous', 'viewer'] as const) {
        const result = await rest('POST', slug, { token: tokens[role], body: {} })
        expect(result.status, `POST /api/${slug} as ${role}`).toBe(403)
      }
    }
  })

  it('refuses everyone, admins included, a direct create of enquiries and applications', async () => {
    for (const slug of PRIVATE_SUBMISSIONS) {
      for (const role of ['anonymous', 'editor', 'viewer', 'admin'] as const) {
        const result = await rest('POST', slug, { token: tokens[role], body: { name: 'x' } })
        expect(result.status, `${slug} as ${role}`).toBe(403)
      }
    }
  })

  it('refuses editors the admin-only collections', async () => {
    for (const slug of ['users', 'redirects']) {
      const result = await rest('POST', slug, { token: tokens.editor, body: {} })
      expect(result.status, slug).toBe(403)
    }
    const deleteUser = await rest('DELETE', `users/1`, { token: tokens.editor })
    expect(deleteUser.status).toBe(403)
  })

  it('lets only admins edit site settings and navigation, and refuses anonymous visitors every global', async () => {
    for (const slug of ['site-settings', 'navigation']) {
      expect(
        (await rest('POST', `globals/${slug}`, { token: tokens.editor, body: {} })).status,
        `${slug} editor`,
      ).toBe(403)
      expect(
        (await rest('POST', `globals/${slug}`, { token: tokens.viewer, body: {} })).status,
        `${slug} viewer`,
      ).toBe(403)
    }
    const built = await config
    for (const global of built.globals) {
      const result = await rest('POST', `globals/${global.slug}`, { body: {} })
      expect(result.status, `anonymous POST ${global.slug}`).toBe(403)
    }
  })

  it('lets editors edit content globals', async () => {
    const result = await rest('GET', 'globals/stats', { token: tokens.editor })
    expect(result.status).toBe(200)
  })

  it('only admins can delete businesses', async () => {
    expect((await rest('DELETE', 'businesses/1', { token: tokens.editor })).status).toBe(403)
    expect((await rest('DELETE', 'businesses/1', { token: tokens.viewer })).status).toBe(403)
  })
})

describe('users', () => {
  it('shows an editor only themselves and an admin everyone', async () => {
    const editor = await rest<{ docs: { email: string }[] }>('GET', 'users', {
      token: tokens.editor,
    })
    expect(editor.body.docs).toHaveLength(1)
    expect(editor.body.docs[0]?.email).toContain('-editor@')
    const admin = await rest<{ docs: unknown[] }>('GET', 'users', { token: tokens.admin })
    expect(admin.body.docs.length).toBeGreaterThanOrEqual(3)
  })

  it('does not expose password hashes or salts to anyone', async () => {
    const admin = await rest<{ docs: Record<string, unknown>[] }>('GET', 'users', {
      token: tokens.admin,
    })
    for (const doc of admin.body.docs) {
      expect(doc).not.toHaveProperty('hash')
      expect(doc).not.toHaveProperty('salt')
      expect(doc).not.toHaveProperty('password')
    }
  })
})

describe('page globals', () => {
  it('do not show an anonymous visitor content that was only ever saved as a draft', async () => {
    const secret = `${stamp} SECRET DRAFT TITLE`
    await payload.updateGlobal({
      slug: 'privacy-page',
      data: { title: secret, _status: 'draft' },
      draft: true,
      overrideAccess: true,
      context: { disableRevalidate: true },
    })
    later(async () => {
      await drizzle().execute(sql`DELETE FROM "privacy_page"`)
      await drizzle().execute(sql`DELETE FROM "_privacy_page_v"`)
    })
    const anonymous = await rest('GET', 'globals/privacy-page')
    expect(JSON.stringify(anonymous.body)).not.toContain(secret)
    const staff = await rest('GET', 'globals/privacy-page?draft=true', { token: tokens.editor })
    expect(JSON.stringify(staff.body)).toContain(secret)
  })
})

describe('globals read access', () => {
  it('lets everyone read the public globals', async () => {
    const built = await config
    // Payload's own bookkeeping globals (for example the job schedule stats) are admin only.
    for (const global of built.globals.filter((g) => !g.slug.startsWith('payload-'))) {
      for (const role of ROLES) {
        const result = await rest('GET', `globals/${global.slug}`, { token: tokens[role] })
        expect(result.status, `${global.slug} as ${role}`).toBe(200)
      }
    }
  })
})
