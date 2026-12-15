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

/** How many records use an image, per place. Only places that use it are returned. */
export async function findMediaUsage(
  payload: Payload,
  mediaId: number | string,
): Promise<MediaUse[]> {
  const counts = await Promise.all(
    MEDIA_USAGE.map(async (usage) => {
      const { totalDocs } = await payload.count({
        collection: usage.collection,
        where: { [usage.path]: { equals: mediaId } },
        overrideAccess: true,
      })
      return { label: usage.label, count: totalDocs }
    }),
  )
  return counts.filter((use) => use.count > 0)
}
