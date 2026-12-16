import config from '@payload-config'
import { getPayload, type Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'

import { firstUserAndRoles } from '@/collections/Users/hooks'
import type { User } from '@/payload-types'

const STRONG = 'Correct-Horse-Battery-9'
const stamp = Date.now()
const email = (name: string) => `${name}-${stamp}@users-test.example`

let payload: Payload
const created: number[] = []

async function makeUser(name: string, roles: ('admin' | 'editor' | 'viewer')[]): Promise<User> {
  const user = await payload.create({
    collection: 'users',
    data: { email: email(name), password: STRONG, roles },
    overrideAccess: true,
  })
  created.push(user.id)
  return user
}

describe('users, roles and lockout', () => {
  let admin: User
  let editor: User
  let viewer: User

  beforeAll(async () => {
    payload = await getPayload({ config })
    admin = await makeUser('admin', ['admin'])
    editor = await makeUser('editor', ['editor'])
    viewer = await makeUser('viewer', ['viewer'])
  })

  afterAll(async () => {
    for (const id of created) {
      await payload.delete({ collection: 'users', id, overrideAccess: true }).catch(() => undefined)
    }
  })

  it('rejects a weak password', async () => {
    await expect(
      payload.create({
        collection: 'users',
        data: { email: email('weak'), password: 'password', roles: ['editor'] },
        user: admin,
        overrideAccess: false,
      }),
    ).rejects.toThrow(/Password needs/)
  })

  it('lets an admin create an editor, defaulting roles to editor', async () => {
    const user = await payload.create({
      collection: 'users',
      // roles is omitted on purpose: it has a default value.
      data: { email: email('default-role'), password: STRONG } as {
        email: string
        password: string
        roles: ['editor']
      },
      user: admin,
      overrideAccess: false,
    })
    created.push(user.id)
    expect(user.roles).toEqual(['editor'])
  })

  it('stops editors and viewers creating or deleting users', async () => {
    for (const actor of [editor, viewer]) {
      await expect(
        payload.create({
          collection: 'users',
          data: { email: email('nope'), password: STRONG, roles: ['admin'] },
          user: actor,
          overrideAccess: false,
        }),
      ).rejects.toThrow()
      await expect(
        payload.delete({ collection: 'users', id: admin.id, user: actor, overrideAccess: false }),
      ).rejects.toThrow()
    }
  })

  it('stops a user granting themselves admin', async () => {
    const updated = await payload.update({
      collection: 'users',
      id: editor.id,
      data: { name: 'Edited', roles: ['admin'] },
      user: editor,
      overrideAccess: false,
    })
    expect(updated.name).toBe('Edited')
    const fresh = await payload.findByID({
      collection: 'users',
      id: editor.id,
      overrideAccess: true,
    })
    expect(fresh.roles).toEqual(['editor'])
  })

  it('hides other users from non-admins and shows only self', async () => {
    const asEditor = await payload.find({
      collection: 'users',
      user: editor,
      overrideAccess: false,
    })
    expect(asEditor.docs.map((u) => u.id)).toEqual([editor.id])
    const asAdmin = await payload.find({ collection: 'users', user: admin, overrideAccess: false })
    expect(asAdmin.docs.map((u) => u.id)).toEqual(
      expect.arrayContaining([admin.id, editor.id, viewer.id]),
    )
  })

  it('denies anonymous reads of users', async () => {
    await expect(payload.find({ collection: 'users', overrideAccess: false })).rejects.toThrow()
  })

  it('locks the account for ten minutes after five wrong passwords', async () => {
    const target = await makeUser('lockme', ['editor'])
    for (let i = 0; i < 5; i += 1) {
      await expect(
        payload.login({
          collection: 'users',
          data: { email: target.email, password: 'Wrong-Password-1!' },
        }),
      ).rejects.toThrow()
    }
    await expect(
      payload.login({ collection: 'users', data: { email: target.email, password: STRONG } }),
    ).rejects.toThrow(/locked/i)
    const locked = await payload.findByID({
      collection: 'users',
      id: target.id,
      overrideAccess: true,
      showHiddenFields: true,
    })
    const until = new Date(locked.lockUntil as string).getTime()
    const minutes = (until - Date.now()) / 60_000
    expect(minutes).toBeGreaterThan(8)
    expect(minutes).toBeLessThanOrEqual(10.1)
  }, 30_000)
})

describe('first user rule', () => {
  const run = (totalDocs: number) =>
    firstUserAndRoles({
      collection: {} as never,
      context: {},
      data: { email: 'x@y.test', roles: ['editor'] },
      operation: 'create',
      req: { payload: { count: vi.fn().mockResolvedValue({ totalDocs }) } } as never,
    })

  it('forces the very first user to admin', async () => {
    expect(await run(0)).toMatchObject({ roles: ['admin'] })
  })

  it('refuses to create the first user on production unless allowed', async () => {
    vi.stubEnv('VERCEL_ENV', 'production')
    vi.stubEnv('ALLOW_FIRST_USER', '')
    await expect(run(0)).rejects.toThrow(/disabled on production/)
    vi.stubEnv('ALLOW_FIRST_USER', 'true')
    await expect(run(0)).resolves.toMatchObject({ roles: ['admin'] })
    vi.unstubAllEnvs()
  })

  it('does not interfere once users exist', async () => {
    vi.stubEnv('VERCEL_ENV', 'production')
    expect(await run(3)).toMatchObject({ roles: ['editor'] })
    vi.unstubAllEnvs()
  })
})
