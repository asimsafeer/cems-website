import {
  ValidationError,
  type CollectionBeforeChangeHook,
  type CollectionConfig,
  type Field,
  type GlobalBeforeChangeHook,
  type GlobalConfig,
  type PayloadRequest,
} from 'payload'

/**
 * Media rights gate: an image marked "Needs clearing" cannot be used on anything public.
 * Collections with drafts: checked when the document is being published. Collections without
 * drafts: checked on every save, because every saved document is public.
 */

export type MediaRef = { path: string; id: number | string }

const idOf = (value: unknown): number | string | null => {
  if (typeof value === 'number' || typeof value === 'string') return value
  if (value && typeof value === 'object' && 'id' in value) {
    const id = (value as { id: unknown }).id
    if (typeof id === 'number' || typeof id === 'string') return id
  }
  return null
}

const asRecord = (value: unknown): Record<string, unknown> =>
  value && typeof value === 'object' ? (value as Record<string, unknown>) : {}

/** True when the field list contains at least one upload or relationship to `media` (any depth). */
export function hasMediaFields(fields: Field[]): boolean {
  return fields.some((field) => {
    if ((field.type === 'upload' || field.type === 'relationship') && field.relationTo === 'media')
      return true
    if (field.type === 'tabs') return field.tabs.some((tab) => hasMediaFields(tab.fields))
    if (field.type === 'blocks') return field.blocks.some((block) => hasMediaFields(block.fields))
    if ('fields' in field && Array.isArray(field.fields)) return hasMediaFields(field.fields)
    return false
  })
}

/** Every media id referenced by `data`, with the dotted path of the field it sits in. */
export function collectMediaRefs(fields: Field[], data: unknown, prefix = ''): MediaRef[] {
  const refs: MediaRef[] = []
  const record = asRecord(data)

  for (const field of fields) {
    if (field.type === 'tabs') {
      for (const tab of field.tabs) {
        if ('name' in tab && tab.name) {
          refs.push(...collectMediaRefs(tab.fields, record[tab.name], `${prefix}${tab.name}.`))
        } else {
          refs.push(...collectMediaRefs(tab.fields, record, prefix))
        }
      }
      continue
    }

    const name = 'name' in field ? field.name : undefined
    if (!name) {
      // Unnamed containers (row, collapsible) share the parent's data.
      if ('fields' in field && Array.isArray(field.fields)) {
        refs.push(...collectMediaRefs(field.fields, record, prefix))
      }
      continue
    }

    const value = record[name]
    const path = `${prefix}${name}`
    if (value === null || value === undefined) continue

    if (
      (field.type === 'upload' || field.type === 'relationship') &&
      field.relationTo === 'media'
    ) {
      const items = Array.isArray(value) ? value : [value]
      for (const item of items) {
        const id = idOf(item)
        if (id !== null) refs.push({ path, id })
      }
    } else if (field.type === 'group') {
      refs.push(...collectMediaRefs(field.fields, value, `${path}.`))
    } else if (field.type === 'array' && Array.isArray(value)) {
      value.forEach((row, index) =>
        refs.push(...collectMediaRefs(field.fields, row, `${path}.${index}.`)),
      )
    } else if (field.type === 'blocks' && Array.isArray(value)) {
      value.forEach((row, index) => {
        const blockType = asRecord(row).blockType
        const block = field.blocks.find((b) => b.slug === blockType)
        if (block) refs.push(...collectMediaRefs(block.fields, row, `${path}.${index}.`))
      })
    }
  }
  return refs
}

/** Which of the referenced media are marked needs-clearing. Reads through the Local API. */
export async function findUnclearedRefs(
  refs: MediaRef[],
  req: PayloadRequest,
): Promise<MediaRef[]> {
  if (refs.length === 0) return []
  const ids = [...new Set(refs.map((ref) => ref.id))]
  const { docs } = await req.payload.find({
    collection: 'media',
    where: { and: [{ id: { in: ids } }, { rights: { equals: 'needs-clearing' } }] },
    depth: 0,
    limit: ids.length,
    pagination: false,
    overrideAccess: true,
    req,
    select: { filename: true },
  })
  const blocked = new Set(docs.map((doc) => String(doc.id)))
  return refs.filter((ref) => blocked.has(String(ref.id)))
}

const hasDrafts = (versions: unknown): boolean =>
  typeof versions === 'object' &&
  versions !== null &&
  Boolean((versions as { drafts?: unknown }).drafts)

type GateTarget = {
  fields: Field[]
  hasDrafts: boolean
  label: string
  kind: 'collection' | 'global'
  slug: string
}

async function runGate(
  target: GateTarget,
  data: unknown,
  originalDoc: unknown,
  req: PayloadRequest,
): Promise<void> {
  const merged = { ...asRecord(originalDoc), ...asRecord(data) }
  if (target.hasDrafts && merged._status !== 'published') return

  const blocked = await findUnclearedRefs(collectMediaRefs(target.fields, merged), req)
  if (blocked.length === 0) return

  const message =
    'This image is marked "Needs clearing" and cannot be used on published content. Replace it, or change its rights status in Media once cleared.'
  throw new ValidationError(
    {
      ...(target.kind === 'collection' ? { collection: target.slug } : { global: target.slug }),
      errors: blocked.map((ref) => ({ path: ref.path, message })),
      req,
    },
    req.t,
  )
}

export const collectionMediaGate =
  (config: CollectionConfig): CollectionBeforeChangeHook =>
  async ({ data, originalDoc, req }) => {
    await runGate(
      {
        fields: config.fields,
        hasDrafts: hasDrafts(config.versions),
        kind: 'collection',
        label: config.slug,
        slug: config.slug,
      },
      data,
      originalDoc,
      req,
    )
    return data
  }

export const globalMediaGate =
  (config: GlobalConfig): GlobalBeforeChangeHook =>
  async ({ data, originalDoc, req }) => {
    await runGate(
      {
        fields: config.fields,
        hasDrafts: hasDrafts(config.versions),
        kind: 'global',
        label: config.slug,
        slug: config.slug,
      },
      data,
      originalDoc,
      req,
    )
    return data
  }
