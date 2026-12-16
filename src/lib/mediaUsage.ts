import type { Payload } from 'payload'

import type { CollectionSlug } from 'payload'

/** Where an image can be used: the collection and the query path of the field holding it. */
export const MEDIA_USAGE: { collection: CollectionSlug; path: string; label: string }[] = [
  { collection: 'businesses', path: 'logoLight', label: 'Business logo' },
  { collection: 'businesses', path: 'logoDark', label: 'Business logo (dark)' },
  { collection: 'businesses', path: 'cardImage', label: 'Business card' },
  { collection: 'businesses', path: 'hero.photos.photo', label: 'Business hero' },
  { collection: 'businesses', path: 'ownSites.photos.photo', label: 'Own sites' },
  { collection: 'businesses', path: 'gallery.image', label: 'Business gallery' },
  { collection: 'projects', path: 'photos.photo', label: 'Project photos' },
  { collection: 'case-studies', path: 'image', label: 'Case study' },
  { collection: 'people', path: 'photo', label: 'Person photo' },
  { collection: 'recognitions', path: 'image', label: 'Recognition' },
  { collection: 'clients', path: 'logo', label: 'Client logo' },
  { collection: 'sdgs', path: 'icon', label: 'Goal icon' },
  { collection: 'units', path: 'logo', label: 'Unit logo' },
  { collection: 'rooms', path: 'photos.photo', label: 'Room photos' },
  { collection: 'experiences', path: 'images.image', label: 'Experience images' },
  { collection: 'kalam-places', path: 'image', label: 'Kalam place' },
  { collection: 'farms', path: 'image', label: 'Farm photo' },
]

export type MediaUse = { label: string; count: number }

/** Every id stored at a dotted path in a document, through any arrays on the way. */
export function valuesAtPath(value: unknown, segments: string[]): unknown[] {
  if (value === null || value === undefined) return []
  if (Array.isArray(value)) return value.flatMap((item) => valuesAtPath(item, segments))
  const [head, ...rest] = segments
  if (head === undefined) return [value]
  if (typeof value !== 'object') return []
  return valuesAtPath((value as Record<string, unknown>)[head], rest)
}

const idOf = (value: unknown): string | null => {
  if (typeof value === 'number' || typeof value === 'string') return String(value)
  if (value && typeof value === 'object' && 'id' in value)
    return idOf((value as { id: unknown }).id)
  return null
}

/**
 * Where each of the given images is used, in one query per place (so a handful of images and
 * hundreds of images cost the same). Returns image id -> the places that use it, with counts.
 */
export async function findMediaUsage(
  payload: Payload,
  mediaIds: (number | string)[],
): Promise<Map<string, MediaUse[]>> {
  const wanted = new Set(mediaIds.map(String))
  const result = new Map<string, MediaUse[]>()
  if (wanted.size === 0) return result

  await Promise.all(
    MEDIA_USAGE.map(async (usage) => {
      const segments = usage.path.split('.')
      const { docs } = await payload.find({
        collection: usage.collection,
        where: { [usage.path]: { in: [...wanted] } },
        depth: 0,
        limit: 1000,
        pagination: false,
        overrideAccess: true,
        draft: true,
        select: { [segments[0] as string]: true },
      })
      const counts = new Map<string, number>()
      for (const doc of docs) {
        for (const value of valuesAtPath(doc, segments)) {
          const id = idOf(value)
          if (id && wanted.has(id)) counts.set(id, (counts.get(id) ?? 0) + 1)
        }
      }
      for (const [id, count] of counts) {
        result.set(id, [...(result.get(id) ?? []), { label: usage.label, count }])
      }
    }),
  )
  return result
}
