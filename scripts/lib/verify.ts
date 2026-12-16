/**
 * Checks of what is in the database after an import (phase 3, task 10). Used by
 * `pnpm migrate:verify`, `pnpm check:relations` and `pnpm check:imported`.
 */
import type { Field, Payload, PayloadRequest } from 'payload'

import { collectMediaRefs } from '@/hooks/mediaRightsGate'
import { findViolations, lexicalToText, type RuleViolation } from '@/lib/contentRules'

type Id = number | string
const asRecord = (value: unknown): Record<string, unknown> =>
  value && typeof value === 'object' ? (value as Record<string, unknown>) : {}

/** Every collection and global the importer writes to, with its fields. */
export function contentTargets(payload: Payload) {
  const skip = new Set([
    'users',
    'enquiries',
    'applications',
    'payload-jobs',
    'pages',
    'posts',
    'categories',
    'search',
    'forms',
    'form-submissions',
    'redirects',
  ])
  const collections = payload.config.collections
    .filter((c) => !skip.has(c.slug) && !c.slug.startsWith('payload-'))
    .map((c) => ({
      kind: 'collection' as const,
      slug: c.slug,
      fields: c.fields,
      drafts: Boolean((c.versions as { drafts?: unknown } | undefined)?.drafts),
    }))
  const globals = payload.config.globals.map((g) => ({
    kind: 'global' as const,
    slug: g.slug,
    fields: g.fields,
    drafts: Boolean((g.versions as { drafts?: unknown } | undefined)?.drafts),
  }))
  return [...collections, ...globals]
}

type Target = ReturnType<typeof contentTargets>[number]

/** All documents of a target. `published` leaves out draft-only changes (what visitors can see). */
export async function readAll(
  payload: Payload,
  target: Target,
  published = false,
  req?: PayloadRequest,
): Promise<Record<string, unknown>[]> {
  if (target.kind === 'global') {
    const doc = await payload.findGlobal({
      slug: target.slug as never,
      depth: 0,
      draft: !published && target.drafts,
      overrideAccess: true,
      req,
    })
    return [doc as unknown as Record<string, unknown>]
  }
  const result = await payload.find({
    collection: target.slug as never,
    depth: 0,
    pagination: false,
    limit: 0,
    draft: !published && target.drafts,
    overrideAccess: true,
    req,
  })
  return (result.docs as unknown as Record<string, unknown>[]).filter(
    (doc) => !published || !target.drafts || doc._status === 'published',
  )
}

// ---------- relationships ----------

export type RelationRef = { to: string; id: Id; path: string }

const idOf = (value: unknown): Id | null => {
  if (typeof value === 'number' || typeof value === 'string') return value
  if (value && typeof value === 'object' && 'id' in value)
    return idOf((value as { id: unknown }).id)
  return null
}

/** Every relationship and upload value in `data`, with the collection it points at. */
export function collectRelations(fields: Field[], data: unknown, prefix = ''): RelationRef[] {
  const refs: RelationRef[] = []
  const record = asRecord(data)
  for (const field of fields) {
    if (field.type === 'tabs') {
      for (const tab of field.tabs) {
        const scope = 'name' in tab && tab.name ? record[tab.name] : record
        refs.push(
          ...collectRelations(
            tab.fields,
            scope,
            'name' in tab && tab.name ? `${prefix}${tab.name}.` : prefix,
          ),
        )
      }
      continue
    }
    const name = 'name' in field ? field.name : undefined
    if (!name) {
      if ('fields' in field && Array.isArray(field.fields))
        refs.push(...collectRelations(field.fields, record, prefix))
      continue
    }
    const value = record[name]
    if (value === null || value === undefined) continue
    const path = `${prefix}${name}`
    if (field.type === 'relationship' || field.type === 'upload') {
      for (const item of Array.isArray(value) ? value : [value]) {
        if (item && typeof item === 'object' && 'relationTo' in item) {
          const id = idOf((item as { value: unknown }).value)
          if (id !== null)
            refs.push({ to: String((item as { relationTo: string }).relationTo), id, path })
        } else {
          const id = idOf(item)
          const to = Array.isArray(field.relationTo) ? null : field.relationTo
          if (id !== null && to) refs.push({ to, id, path })
        }
      }
    } else if (field.type === 'group') {
      refs.push(...collectRelations(field.fields, value, `${path}.`))
    } else if (field.type === 'array' && Array.isArray(value)) {
      value.forEach((row, index) =>
        refs.push(...collectRelations(field.fields, row, `${path}.${index}.`)),
      )
    } else if (field.type === 'blocks' && Array.isArray(value)) {
      value.forEach((row, index) => {
        const block = field.blocks.find((b) => b.slug === asRecord(row).blockType)
        if (block) refs.push(...collectRelations(block.fields, row, `${path}.${index}.`))
      })
    }
  }
  return refs
}

export type BrokenLink = { from: string; path: string; to: string; id: Id }

/** Walks every relationship of every imported record and lists the ones that point at nothing. */
export async function walkRelations(
  payload: Payload,
  req?: PayloadRequest,
): Promise<{ checked: number; broken: BrokenLink[] }> {
  const found: (RelationRef & { from: string })[] = []
  for (const target of contentTargets(payload)) {
    for (const doc of await readAll(payload, target, false, req)) {
      const label =
        target.kind === 'global' ? `global/${target.slug}` : `${target.slug}/${String(doc.id)}`
      for (const ref of collectRelations(target.fields, doc)) found.push({ ...ref, from: label })
    }
  }
  const wanted = new Map<string, Set<string>>()
  for (const ref of found) {
    if (!wanted.has(ref.to)) wanted.set(ref.to, new Set())
    wanted.get(ref.to)?.add(String(ref.id))
  }
  const present = new Map<string, Set<string>>()
  for (const [collection, ids] of wanted) {
    const { docs } = await payload.find({
      collection: collection as never,
      where: { id: { in: [...ids] } },
      depth: 0,
      pagination: false,
      limit: 0,
      draft: true,
      overrideAccess: true,
      req,
      select: { id: true } as never,
    })
    present.set(collection, new Set(docs.map((d) => String((d as { id: Id }).id))))
  }
  const broken = found
    .filter((ref) => !present.get(ref.to)?.has(String(ref.id)))
    .map((ref) => ({ from: ref.from, path: ref.path, to: ref.to, id: ref.id }))
  return { checked: found.length, broken }
}

// ---------- content rules ----------

const SKIP_KEYS = new Set([
  'slug',
  'key',
  'code',
  'kind',
  'filename',
  'url',
  'href',
  'mimeType',
  'colour',
  'accentColour',
  '_status',
  'id',
  'createdAt',
  'updatedAt',
  'path',
  'prefix',
  'thumbnailURL',
])

export type Finding = { where: string; field: string; violation: RuleViolation }

function strings(value: unknown, path: string, out: { path: string; text: string }[]): void {
  if (typeof value === 'string') out.push({ path, text: value })
  else if (Array.isArray(value)) value.forEach((v, i) => strings(v, `${path}[${i}]`, out))
  else if (value && typeof value === 'object') {
    const record = value as Record<string, unknown>
    if (record.root && typeof record.root === 'object')
      out.push({ path, text: lexicalToText(record) })
    else
      for (const [k, v] of Object.entries(record))
        if (!SKIP_KEYS.has(k)) strings(v, `${path}.${k}`, out)
  }
}

/** Phrases that put a joint-venture or partner on BRT work (plan README section 3, rule 7). */
const BRT_PARTNER =
  /\b(?:joint venture|JV|consortium|in partnership with|alongside)\b|\bwith\s+(?:TYPSA|AGES|GRC|WSSP|PEDO)\b/i

export async function scanContent(
  payload: Payload,
  req?: PayloadRequest,
): Promise<{ scanned: number; findings: Finding[] }> {
  const findings: Finding[] = []
  let scanned = 0
  for (const target of contentTargets(payload)) {
    for (const doc of await readAll(payload, target, false, req)) {
      const label =
        target.kind === 'global'
          ? `global/${target.slug}`
          : `${target.slug}/${String((doc.title ?? doc.name ?? doc.question ?? doc.label ?? doc.id) as string)}`
      const kind = typeof doc.kind === 'string' ? doc.kind : null
      let energy = target.slug === 'businesses' && kind === 'energy'
      if (target.slug === 'projects' || target.slug === 'case-studies') {
        const ids = [...(Array.isArray(doc.businesses) ? doc.businesses : []), doc.business]
          .filter(Boolean)
          .map(String)
        if (ids.length > 0) {
          const { docs } = await payload.find({
            collection: 'businesses',
            where: { id: { in: ids } },
            depth: 0,
            pagination: false,
            limit: 0,
            draft: true,
            overrideAccess: true,
            req,
            select: { kind: true },
          })
          const kinds = docs.map((d) => String(d.kind))
          energy = kinds.includes('energy') && !kinds.includes('om')
        }
      }
      const found: { path: string; text: string }[] = []
      strings(doc, '', found)
      for (const { path, text } of found) {
        scanned++
        for (const violation of findViolations(text, { energy }))
          findings.push({ where: label, field: path.replace(/^\./, ''), violation })
        if (/\bBRT\b|TransPeshawar/i.test(text) && BRT_PARTNER.test(text)) {
          findings.push({
            where: label,
            field: path.replace(/^\./, ''),
            violation: {
              rule: 'wrong-brt',
              match: text.match(BRT_PARTNER)?.[0] ?? '',
              message: 'A partner or joint venture is named on BRT work.',
            },
          })
        }
      }
    }
  }
  return { scanned, findings }
}

// ---------- rights and documents ----------

export type RightsFinding = { where: string; path: string; mediaId: Id }

/** Published content that points at an image marked "needs clearing". */
export async function publishedUncleared(
  payload: Payload,
  req?: PayloadRequest,
): Promise<RightsFinding[]> {
  const { docs } = await payload.find({
    collection: 'media',
    where: { rights: { equals: 'needs-clearing' } },
    depth: 0,
    pagination: false,
    limit: 0,
    overrideAccess: true,
    req,
    select: { alt: true },
  })
  const blocked = new Set(docs.map((d) => String(d.id)))
  const hits: RightsFinding[] = []
  for (const target of contentTargets(payload)) {
    for (const doc of await readAll(payload, target, true, req)) {
      for (const ref of collectMediaRefs(target.fields, doc)) {
        if (blocked.has(String(ref.id)))
          hits.push({
            where:
              target.kind === 'global'
                ? `global/${target.slug}`
                : `${target.slug}/${String(doc.id)}`,
            path: ref.path,
            mediaId: ref.id,
          })
      }
    }
  }
  return hits
}

/** Documents that hold a file without a named reviewer having ticked the redaction check. */
export async function documentsWithoutReview(
  payload: Payload,
  req?: PayloadRequest,
): Promise<string[]> {
  const { docs } = await payload.find({
    collection: 'documents',
    depth: 0,
    pagination: false,
    limit: 0,
    draft: true,
    overrideAccess: true,
    req,
  })
  return docs
    .filter((d) => d.filename && !(d.redactionChecked === true && d.redactionCheckedBy))
    .map((d) => String(d.title))
}
