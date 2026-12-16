import { sql } from '@payloadcms/db-postgres'
import type { Payload } from 'payload'

type Execute = { execute: (query: unknown) => Promise<{ rows: { id: number }[] }> }

/** Inserts a media row directly: media normally needs a file in storage, tests only need the row. */
export async function insertMedia(
  payload: Payload,
  rights: 'own' | 'needs-clearing',
  tag: string,
): Promise<{ id: number; remove: () => Promise<unknown> }> {
  const drizzle = (payload.db as unknown as { drizzle: Execute }).drizzle
  const result = await drizzle.execute(sql`
    INSERT INTO "media" ("alt", "rights", "filename", "mime_type", "filesize", "updated_at", "created_at")
    VALUES ('Test image', ${rights}, ${`${tag}-${rights}-${Math.random().toString(36).slice(2)}.png`}, 'image/png', 10, now(), now())
    RETURNING "id"`)
  const id = (result.rows[0] as { id: number }).id
  return { id, remove: () => drizzle.execute(sql`DELETE FROM "media" WHERE "id" = ${id}`) }
}

/**
 * A published business of the given kind. `kind` is unique, so if one already exists (a seeded or
 * hand-made database) it is reused and left alone; otherwise one is created and `remove` deletes it.
 */
export async function ensureBusiness(
  payload: Payload,
  kind: 'energy' | 'mep' | 'om' | 'hospitality' | 'poultry',
  tag: string,
): Promise<{ id: number; remove: () => Promise<unknown> }> {
  // Published only: opening a create form in the admin leaves blank autosaved drafts behind, and a
  // blank draft is not a usable business.
  const existing = await payload.find({
    collection: 'businesses',
    where: { and: [{ kind: { equals: kind } }, { _status: { equals: 'published' } }] },
    depth: 0,
    limit: 1,
    overrideAccess: true,
  })
  const found = existing.docs[0]
  if (found) return { id: found.id, remove: async () => undefined }

  const logo = await insertMedia(payload, 'own', tag)
  const doc = await payload.create({
    collection: 'businesses',
    data: {
      kind,
      name: `${tag} ${kind}`,
      shortName: kind,
      logoLight: logo.id,
      _status: 'published',
    } as never,
    overrideAccess: true,
    context: { disableRevalidate: true },
  })
  return {
    id: doc.id,
    remove: async () => {
      await payload.delete({ collection: 'businesses', id: doc.id, overrideAccess: true })
      await logo.remove()
    },
  }
}
