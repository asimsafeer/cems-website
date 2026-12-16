/**
 * Builds the media manifest: one record per distinct image, with the alt text, rights and focal
 * point that the importer needs. Pure: no file access, so it is unit tested.
 */
import {
  CLIENT_LOGO,
  DEFAULT_PHOTO_CREDIT,
  GOAL_ICON,
  MEDIA_OVERRIDES,
  type MediaOverride,
  type Rights,
} from '../data/media-manifest'
import { MAX_BYTES, MAX_WIDTH, outputName } from './images'
import type { ImageRef } from './imageRefs'

export type Kind = 'photo' | 'logo' | 'icon'

export type Source = {
  /** Path under `assets/`. */
  path: string
  bytes: number
  width: number
  height: number
}

export type Optimised = {
  extension: string
  mime: string
  width: number
  height: number
  bytes: number
  quality: number | null
  avifBytes: number | null
}

export type MediaRecord = {
  key: string
  aliases: string[]
  filename: string
  kind: Kind
  mime: string
  width: number
  height: number
  bytes: number
  avifBytes: number | null
  quality: number | null
  sourceBytes: number
  alt: string | null
  decorative: boolean
  credit: string | null
  rights: Rights
  sourceNote: string | null
  clearingOwner: string | null
  focal: { x: number; y: number } | null
  hero: boolean
  usedOn: { page: string; where: string }[]
}

export const kindOf = (path: string): Kind =>
  path.endsWith('.svg') ? 'icon' : path.endsWith('.png') ? 'logo' : 'photo'

/** Overrides for the canonical path and any alias, the canonical one winning. */
function overridesFor(key: string, aliases: string[]): MediaOverride {
  const merged: MediaOverride = {}
  for (const path of [...aliases, key]) Object.assign(merged, MEDIA_OVERRIDES[path])
  return merged
}

function defaultsFor(key: string): MediaOverride {
  if (key.startsWith('logos/')) return CLIENT_LOGO
  if (key.startsWith('sdg-')) return GOAL_ICON
  return {}
}

export type BuildInput = {
  /** Distinct images: canonical source plus the paths that are the same picture. */
  groups: { key: string; aliases: string[]; source: Source; optimised: Optimised }[]
  refs: ImageRef[]
}

export type BuildResult = { records: MediaRecord[]; problems: string[] }

export function buildMediaManifest({ groups, refs }: BuildInput): BuildResult {
  const problems: string[] = []
  const known = new Set(groups.flatMap((g) => [g.key, ...g.aliases]))
  for (const ref of refs) {
    if (!known.has(ref.file))
      problems.push(`${ref.page}: ${ref.where} uses ${ref.file}, which is not in assets`)
  }

  const records = groups.map((group): MediaRecord => {
    const paths = new Set([group.key, ...group.aliases])
    const used = refs.filter((ref) => paths.has(ref.file))
    const override = { ...defaultsFor(group.key), ...overridesFor(group.key, group.aliases) }
    const kind = kindOf(group.key)

    const alts = used.map((ref) => ref.alt?.trim() ?? '').filter(Boolean)
    const alt = override.alt ?? [...alts].sort((a, b) => b.length - a.length)[0] ?? null
    const decorative = override.decorative === true
    if (!alt && !decorative) problems.push(`${group.key}: no alt text and not marked decorative`)

    const rights: Rights = override.rights ?? 'own'
    const refCredit = used.map((ref) => ref.credit).find(Boolean)
    const credit = override.credit ?? refCredit ?? (kind === 'photo' ? DEFAULT_PHOTO_CREDIT : null)
    if (rights === 'needs-clearing' && !override.clearingOwner) {
      problems.push(`${group.key}: needs clearing but has no owner`)
    }

    const position = used.map((ref) => ref.objectPosition).find((p) => p && /^\d+%\s+\d+%$/.test(p))
    const fromPosition = position
      ? {
          x: Number.parseInt(position, 10),
          y: Number.parseInt(position.split(/\s+/)[1] ?? '50', 10),
        }
      : null
    const focal =
      override.focal ??
      (fromPosition && !(fromPosition.x === 50 && fromPosition.y === 50) ? fromPosition : null)

    const { optimised } = group
    if (optimised.width > MAX_WIDTH)
      problems.push(`${group.key}: ${optimised.width} px wide, over ${MAX_WIDTH}`)
    if (kind === 'photo' && !override.hero && optimised.bytes > MAX_BYTES) {
      problems.push(
        `${group.key}: ${Math.round(optimised.bytes / 1024)} KB, over the 300 KB limit and not a hero image`,
      )
    }

    return {
      key: group.key,
      aliases: group.aliases,
      filename: outputName(group.key, optimised.extension),
      kind,
      mime: optimised.mime,
      width: optimised.width,
      height: optimised.height,
      bytes: optimised.bytes,
      avifBytes: optimised.avifBytes,
      quality: optimised.quality,
      sourceBytes: group.source.bytes,
      alt,
      decorative,
      credit,
      rights,
      sourceNote: override.sourceNote ?? null,
      clearingOwner: override.clearingOwner ?? null,
      focal,
      hero: override.hero === true,
      usedOn: used
        .map(({ page, where }) => ({ page, where }))
        .filter(
          (u, i, all) => all.findIndex((x) => x.page === u.page && x.where === u.where) === i,
        ),
    }
  })

  records.sort((a, b) => a.key.localeCompare(b.key))
  for (const record of records) {
    if (record.usedOn.length === 0) {
      problems.push(`${record.key}: not used anywhere in the prototype`)
    }
  }
  return { records, problems }
}
