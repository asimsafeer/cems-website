import type { Payload } from 'payload'

/**
 * Deletes applications older than `cutoff` together with their CV files, and CV files that were
 * uploaded but never attached to an application (an abandoned form) after two days. Returns how
 * many applications were removed. The storage is only touched when it is configured.
 */
export async function purgeOldApplications(payload: Payload, cutoff: Date): Promise<number> {
  const { getCvStorage } = await import('./storage')
  const storage = getCvStorage()

  const old = await payload.find({
    collection: 'applications',
    where: { createdAt: { less_than: cutoff.toISOString() } },
    limit: 500,
    depth: 0,
    pagination: false,
    overrideAccess: true,
    select: { cv: true },
  })
  for (const doc of old.docs) {
    const key = doc.cv?.storageKey
    if (key)
      await storage.remove(key).catch((error) => console.error('CV delete failed', String(error)))
  }
  if (old.docs.length > 0) {
    await payload.delete({
      collection: 'applications',
      where: { id: { in: old.docs.map((d) => d.id) } },
      overrideAccess: true,
      context: { disableRevalidate: true },
    })
  }

  try {
    const stale = await storage.listOlderThan(new Date(Date.now() - 2 * 86_400_000))
    if (stale.length > 0) {
      const used = await payload.find({
        collection: 'applications',
        where: { 'cv.storageKey': { in: stale } },
        limit: stale.length,
        depth: 0,
        pagination: false,
        overrideAccess: true,
        select: { cv: true },
      })
      const kept = new Set(used.docs.map((d) => d.cv?.storageKey))
      for (const key of stale) if (!kept.has(key)) await storage.remove(key).catch(() => undefined)
    }
  } catch (error) {
    console.error('Orphan CV cleanup skipped', error instanceof Error ? error.message : '')
  }
  return old.docs.length
}
