import { execFileSync } from 'node:child_process'

import config from '@payload-config'
import { getPayload } from 'payload'

/** e2e tests wipe the users table, so refuse to run against anything but a local or CI database. */
export function assertThrowawayDatabase(): void {
  const uri = process.env.DATABASE_URI ?? ''
  const host = URL.canParse(uri) ? new URL(uri).hostname : ''
  const local = ['localhost', '127.0.0.1', 'postgres'].includes(host)
  if (!local) {
    throw new Error(`Refusing to run e2e tests against non-local database host "${host}".`)
  }
}

export async function deleteAllUsers(): Promise<void> {
  assertThrowawayDatabase()
  const payload = await getPayload({ config })
  await payload.delete({ collection: 'users', where: { id: { exists: true } } })
}

export async function createUser(
  data: { email: string; password: string },
  roles: ('admin' | 'editor' | 'viewer')[] = ['admin'],
): Promise<void> {
  assertThrowawayDatabase()
  const payload = await getPayload({ config })
  await payload.create({ collection: 'users', data: { ...data, roles } })
}

/**
 * The walkthrough replaces the seeded Energy business with its own. Seeding again puts the seeded
 * pages back, so the specs that run after it (the link crawl) still find the business pages.
 */
export function restoreSeededPages(): void {
  assertThrowawayDatabase()
  // On Windows `pnpm` is a .cmd file, which only a shell can start.
  execFileSync('pnpm', ['seed:pages'], {
    stdio: 'ignore',
    env: process.env,
    shell: process.platform === 'win32',
  })
}

/** Throwaway business and image rows for the editor walkthrough, created without going through R2. */
export async function createBusinessFixture(kind: 'energy' | 'om', name: string): Promise<number> {
  assertThrowawayDatabase()
  const payload = await getPayload({ config })
  const { sql } = await import('@payloadcms/db-postgres')
  const drizzle = (
    payload.db as unknown as {
      drizzle: { execute: (query: unknown) => Promise<{ rows: { id: number }[] }> }
    }
  ).drizzle
  const filename = `walkthrough-${kind}-${Date.now()}.png`
  const media = await drizzle.execute(sql`
    INSERT INTO "media" ("alt", "rights", "filename", "mime_type", "filesize", "updated_at", "created_at")
    VALUES ('Walkthrough logo', 'own', ${filename}, 'image/png', 10, now(), now()) RETURNING "id"`)
  const logo = (media.rows[0] as { id: number }).id
  await payload.delete({
    collection: 'businesses',
    where: { kind: { equals: kind } },
    overrideAccess: true,
  })
  const business = await payload.create({
    collection: 'businesses',
    data: { kind, name, shortName: kind, logoLight: logo, _status: 'published' } as never,
    overrideAccess: true,
    context: { disableRevalidate: true },
  })
  return business.id
}

export async function deleteWalkthroughData(): Promise<void> {
  assertThrowawayDatabase()
  const payload = await getPayload({ config })
  const context = { disableRevalidate: true }
  for (const collection of ['case-studies', 'projects'] as const) {
    await payload.delete({
      collection,
      where: { title: { like: 'Walkthrough' } },
      overrideAccess: true,
      context,
    })
  }
  await payload.delete({
    collection: 'businesses',
    where: { name: { like: 'Walkthrough' } },
    overrideAccess: true,
    context,
  })
}

/** The enquiry saved under a reference, waiting until its emails have been attempted. */
export async function waitForEnquiry(
  reference: string,
  options: { delivered?: boolean; timeoutMs?: number } = {},
) {
  const payload = await getPayload({ config })
  const deadline = Date.now() + (options.timeoutMs ?? 20_000)
  for (;;) {
    const found = await payload.find({
      collection: 'enquiries',
      where: { reference: { equals: reference } },
      limit: 1,
      depth: 0,
      overrideAccess: true,
    })
    const doc = found.docs[0]
    const settled =
      doc &&
      (!options.delivered ||
        (doc.notification?.status !== 'pending' && doc.autoReply?.status !== 'pending'))
    if (settled) return doc
    if (Date.now() > deadline) return doc ?? null
    await new Promise((resolve) => setTimeout(resolve, 500))
  }
}

export async function countEnquiriesFor(email: string): Promise<number> {
  const payload = await getPayload({ config })
  const found = await payload.find({
    collection: 'enquiries',
    where: { email: { equals: email } },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  })
  return found.totalDocs
}
