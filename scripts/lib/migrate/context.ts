/**
 * The importer's working context: talks to Payload through the Local API, remembers which record
 * each stable key became, and keeps the lists that end up in the reports (what was normalised,
 * what is flagged for CEMS, what was left out and why).
 *
 * Idempotent by design: `upsert` looks a record up by its natural key, compares what is stored
 * with what it would write, and writes nothing when they are the same. A second run on the same
 * database therefore changes nothing and creates no new versions.
 */
import type { CollectionSlug, GlobalSlug, Payload, PayloadRequest, Where } from 'payload'

import { collectMediaRefs } from '@/hooks/mediaRightsGate'

import { normaliseDeep, type Change } from './normalise'

export type Flags = {
  dryRun: boolean
  /** Import as drafts only; nothing is published. */
  draft: boolean
  only: string[] | null
}

export type Flag = { area: string; subject: string; note: string }
export type Omission = { area: string; subject: string; reason: string }

type Counts = { created: number; updated: number; unchanged: number }
export type Id = number | string

export type UpsertInput = {
  collection: CollectionSlug
  /** Stable key for this record, used for relationships; unique within the collection. */
  key: string
  /** How to find the record again on a later run. */
  where: Where
  /** The full set of fields this importer owns for the record. */
  data: Record<string, unknown>
  /** Human label for messages and the change report. */
  label?: string
  /** Save as a draft even when publishing (for records another step completes later). */
  forceDraft?: boolean
}

const SKIP_COMPARE = new Set(['id', 'createdAt', 'updatedAt', '_status'])

/** The parts of a rich text node that carry meaning (Payload adds format and version defaults). */
function canonicalLexical(node: unknown): unknown {
  if (!node || typeof node !== 'object') return node
  const n = node as Record<string, unknown>
  return {
    type: n.type,
    ...(typeof n.text === 'string' ? { text: n.text, format: n.format ?? 0 } : {}),
    ...(n.type === 'list' ? { listType: n.listType } : {}),
    ...(n.type === 'link' ? { url: (n.fields as { url?: string } | undefined)?.url } : {}),
    ...(Array.isArray(n.children) ? { children: n.children.map(canonicalLexical) } : {}),
  }
}

/** Drops database ids from array rows and turns populated relationships into ids, to compare. */
function comparable(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(comparable)
  if (value && typeof value === 'object') {
    const record = value as Record<string, unknown>
    if ((record.root as { type?: string } | undefined)?.type === 'root')
      return canonicalLexical(record.root)
    // A populated relationship has an id and the other collection's fields; reduce it to the id.
    if ('id' in record && ('createdAt' in record || 'updatedAt' in record)) return record.id
    if ('relationTo' in record && 'value' in record) return comparable(record.value)
    // Payload stores a field left out as null: a missing key and a null one are the same thing.
    // Keys are sorted: Payload returns fields in schema order, the importer writes them in its own.
    return Object.fromEntries(
      Object.entries(record)
        .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
        .filter(([key]) => key !== 'id' || !('blockType' in record))
        .filter(([key, v]) => !(key === 'id' && typeof v === 'string'))
        .filter(([, v]) => v !== null && v !== undefined)
        .map(([key, v]) => [key, comparable(v)] as const)
        // An empty group is the same as a group left out.
        .filter(([, v]) => !(v && typeof v === 'object' && Object.keys(v).length === 0)),
    )
  }
  return value
}

/** The first field of `wanted` whose stored value differs, or null when they all match. */
export function firstDifference(
  stored: Record<string, unknown>,
  wanted: Record<string, unknown>,
): { key: string; stored: string; wanted: string } | null {
  for (const [key, value] of Object.entries(wanted)) {
    if (SKIP_COMPARE.has(key)) continue
    const have = stored[key]
    const want = value === undefined ? null : value
    const a = JSON.stringify(comparable(have === undefined ? null : have))
    const b = JSON.stringify(comparable(want))
    if (a !== b) return { key, stored: a ?? 'undefined', wanted: b ?? 'undefined' }
  }
  return null
}

/** True when every field in `wanted` is already stored with the same value. */
export function sameData(
  stored: Record<string, unknown>,
  wanted: Record<string, unknown>,
): boolean {
  const difference = firstDifference(stored, wanted)
  if (difference && process.env.MIGRATE_DEBUG) {
    const { stored: x, wanted: y } = difference
    const at = [...x].findIndex((ch, i) => ch !== y[i])
    const from = Math.max(0, at - 60)
    console.log(
      `  differs: ${difference.key} at ${at}\n    stored: ${x.slice(from, at + 120)}\n    wanted: ${y.slice(from, at + 120)}`,
    )
  }
  return difference === null
}

export class Migration {
  readonly ids = new Map<string, Id>()
  readonly counts = new Map<string, Counts>()
  readonly changes: Change[] = []
  readonly flagged: Flag[] = []
  readonly omitted: Omission[] = []
  /** Media ids that the rights gate refuses on published content. */
  readonly uncleared = new Set<Id>()

  constructor(
    readonly payload: Payload,
    readonly flags: Flags,
    readonly req?: PayloadRequest,
  ) {}

  wants(step: string): boolean {
    return this.flags.only === null || this.flags.only.includes(step)
  }

  flag(area: string, subject: string, note: string) {
    this.flagged.push({ area, subject, note })
  }

  omit(area: string, subject: string, reason: string) {
    this.omitted.push({ area, subject, reason })
  }

  private tally(collection: string): Counts {
    let counts = this.counts.get(collection)
    if (!counts) {
      counts = { created: 0, updated: 0, unchanged: 0 }
      this.counts.set(collection, counts)
    }
    return counts
  }

  remember(collection: string, key: string, id: Id) {
    this.ids.set(`${collection}:${key}`, id)
  }

  /** The id a key became. Throws with the key, so a broken relationship is never silent. */
  id(collection: string, key: string): Id {
    const id = this.ids.get(`${collection}:${key}`)
    if (id === undefined)
      throw new Error(`No ${collection} record with key "${key}" (relationship cannot be resolved)`)
    return id
  }

  has(collection: string, key: string): boolean {
    return this.ids.has(`${collection}:${key}`)
  }

  private hasDrafts(collection: CollectionSlug): boolean {
    const config = this.payload.collections[collection]?.config
    return Boolean(config?.versions && (config.versions as { drafts?: unknown }).drafts)
  }

  private hasDraftsGlobal(slug: GlobalSlug): boolean {
    const config = this.payload.globals.config.find((g) => g.slug === slug)
    return Boolean(config?.versions && (config.versions as { drafts?: unknown }).drafts)
  }

  /** The same data minus every row or value that uses an image the rights gate would refuse. */
  withoutUncleared(
    collection: CollectionSlug | GlobalSlug,
    data: Record<string, unknown>,
    isGlobal = false,
  ) {
    if (this.uncleared.size === 0) return { data, withheld: [] as string[] }
    const fields = isGlobal
      ? this.payload.globals.config.find((g) => g.slug === collection)?.fields
      : this.payload.collections[collection as CollectionSlug]?.config.fields
    if (!fields) return { data, withheld: [] as string[] }
    const refs = collectMediaRefs(fields, data).filter((ref) => this.uncleared.has(ref.id))
    if (refs.length === 0) return { data, withheld: [] as string[] }
    const copy = structuredClone(data)
    const rows = new Set<unknown>()
    for (const ref of refs) removeRef(copy, ref.path.split('.'), ref.id, rows)
    dropRows(copy, rows)
    return { data: copy, withheld: refs.map((ref) => ref.path) }
  }

  private ctx() {
    return { disableRevalidate: true }
  }

  private async findOne(collection: CollectionSlug, where: Where, latest: boolean) {
    const result = await this.payload.find({
      collection,
      where,
      limit: 1,
      depth: 0,
      pagination: false,
      draft: latest && this.hasDrafts(collection),
      overrideAccess: true,
      context: this.ctx(),
      req: this.req,
    })
    return (result.docs[0] as unknown as Record<string, unknown> | undefined) ?? null
  }

  async upsert(input: UpsertInput): Promise<Id> {
    const { collection, key } = input
    // The key a record is found by is the cleaned text, so a run after a wording rule is stable.
    const where = normaliseDeep(input.where, `${input.collection}/${input.key}`, [])
    const label = input.label ?? key
    const data = normaliseDeep(input.data, `${collection}/${key}`, this.changes)
    const counts = this.tally(collection)
    const drafts = this.hasDrafts(collection)
    const publish = drafts && !this.flags.draft && !input.forceDraft
    const latest = await this.findOne(collection, where, true)

    // Published copy leaves out anything the rights gate refuses; the draft keeps it.
    const { data: publishable, withheld } = publish
      ? this.withoutUncleared(collection, data)
      : { data, withheld: [] as string[] }
    if (withheld.length > 0) {
      this.flag(
        'Photos waiting for rights',
        `${collection}/${label}`,
        `Published version leaves out: ${withheld.join(', ')}. The draft keeps them.`,
      )
    }

    let id: Id
    let changed = false
    if (!drafts) {
      if (latest && sameData(latest, data)) {
        id = latest.id as Id
      } else if (latest) {
        id = latest.id as Id
        await this.write('update', collection, { id, data })
        changed = true
      } else {
        id = (await this.write('create', collection, { data })).id as Id
        changed = true
      }
    } else if (!publish) {
      // Drafts only: the newest version must equal the data; nothing is published.
      if (latest && sameData(latest, data)) {
        id = latest.id as Id
      } else if (latest) {
        id = latest.id as Id
        await this.write('update', collection, { id, data, draft: true })
        changed = true
      } else {
        id = (
          await this.write('create', collection, {
            data: { ...data, _status: 'draft' },
            draft: true,
          })
        ).id as Id
        changed = true
      }
    } else {
      const stored = latest ? await this.findOne(collection, where, false) : null
      const publishedOk = Boolean(
        stored && stored._status === 'published' && sameData(stored, publishable),
      )
      const latestOk = Boolean(latest && sameData(latest, data))
      if (process.env.MIGRATE_DEBUG && !(latest && publishedOk && latestOk)) {
        console.log(
          `  ${collection}/${key}: latest=${Boolean(latest)} stored=${stored?._status ?? 'none'} publishedOk=${publishedOk} latestOk=${latestOk} withheld=${withheld.length}`,
        )
      }
      if (latest && publishedOk && latestOk) {
        id = latest.id as Id
      } else {
        changed = true
        const publishedData = { ...publishable, _status: 'published' }
        let published = publishedOk
        if (!latest) {
          try {
            id = (await this.write('create', collection, { data: publishedData })).id as Id
            published = true
          } catch (error) {
            if (this.flags.dryRun || !isValidation(error)) throw error
            this.flag('Stays draft', `${collection}/${label}`, describe(error))
            id = (
              await this.write('create', collection, {
                data: { ...data, _status: 'draft' },
                draft: true,
              })
            ).id as Id
          }
        } else {
          id = latest.id as Id
          if (!publishedOk) {
            try {
              await this.write('update', collection, { id, data: publishedData })
              published = true
            } catch (error) {
              if (this.flags.dryRun || !isValidation(error)) throw error
              this.flag('Stays draft', `${collection}/${label}`, describe(error))
            }
          }
          if (!latestOk || (published && withheld.length > 0)) {
            await this.write('update', collection, { id, data, draft: true })
          }
        }
        if (!latest && published && withheld.length > 0) {
          await this.write('update', collection, { id, data, draft: true })
        }
      }
    }
    this.remember(collection, key, id)
    if (changed) counts[latest ? 'updated' : 'created']++
    else counts.unchanged++
    return id
  }

  private async write(
    op: 'create' | 'update',
    collection: CollectionSlug,
    args: { id?: Id; data: Record<string, unknown>; draft?: boolean },
  ): Promise<Record<string, unknown>> {
    const base = {
      collection,
      data: args.data,
      draft: args.draft,
      depth: 0,
      overrideAccess: true,
      context: this.ctx(),
      req: this.req,
    }
    const run = (
      op === 'create'
        ? this.payload.create({ ...base } as never)
        : this.payload.update({ ...base, id: args.id } as never)
    ) as Promise<unknown>
    return (await run) as Record<string, unknown>
  }

  /** Updates a global; same compare-then-write rule as records. */
  async upsertGlobal(slug: GlobalSlug, input: Record<string, unknown>): Promise<void> {
    const counts = this.tally(`global:${slug}`)
    const data = normaliseDeep(input, `global/${slug}`, this.changes)
    const drafts = this.hasDraftsGlobal(slug)
    const base = { slug, depth: 0, overrideAccess: true, context: this.ctx(), req: this.req }
    const read = async (draft: boolean) =>
      (await this.payload.findGlobal({ ...base, draft } as never)) as unknown as Record<
        string,
        unknown
      >
    const publish = drafts && !this.flags.draft
    const { data: publishable, withheld } = publish
      ? this.withoutUncleared(slug, data, true)
      : { data, withheld: [] as string[] }
    if (withheld.length > 0) {
      this.flag(
        'Photos waiting for rights',
        `global/${slug}`,
        `Published version leaves out: ${withheld.join(', ')}. The draft keeps them.`,
      )
    }
    const latest = await read(drafts)
    const stored = publish ? await read(false) : latest
    const latestOk = sameData(latest, data)
    const publishedOk =
      !publish || (stored._status === 'published' && sameData(stored, publishable))
    if (latestOk && publishedOk) {
      counts.unchanged++
      return
    }
    if (!drafts) {
      await this.payload.updateGlobal({ ...base, data } as never)
    } else if (!publish) {
      await this.payload.updateGlobal({ ...base, data, draft: true } as never)
    } else {
      let published = publishedOk
      if (!publishedOk) {
        try {
          await this.payload.updateGlobal({
            ...base,
            data: { ...publishable, _status: 'published' },
          } as never)
          published = true
        } catch (error) {
          if (this.flags.dryRun || !isValidation(error)) throw error
          this.flag('Stays draft', `global/${slug}`, describe(error))
        }
      }
      if (!latestOk || (published && withheld.length > 0)) {
        await this.payload.updateGlobal({ ...base, data, draft: true } as never)
      }
    }
    counts.updated++
  }
}

/**
 * A failed Payload operation rolls back the request's transaction, even one opened by the caller, so
 * a rehearsal (which runs in one transaction) cannot recover from a validation error: it must stop.
 */
const isValidation = (error: unknown): boolean =>
  typeof error === 'object' &&
  error !== null &&
  (error as { name?: string }).name === 'ValidationError'

function describe(error: unknown): string {
  const data = (error as { data?: { errors?: { path?: string; message?: string }[] } }).data
  const first = data?.errors?.map((e) => `${e.path}: ${e.message}`).join('; ')
  return first || (error instanceof Error ? error.message : String(error))
}

/**
 * Takes one refused image out of `root`. The image sits at `steps`, for example `photos.2.photo`.
 * When it is inside a row of an array, the whole row is marked for removal (a gallery row without
 * its photo is meaningless); otherwise the single field is cleared, or the id is filtered out of a
 * list of images.
 */
function removeRef(
  root: Record<string, unknown>,
  steps: string[],
  id: number | string,
  rows: Set<unknown>,
): void {
  let node: unknown = root
  let owner: unknown = null
  for (const step of steps.slice(0, -1)) {
    if (Array.isArray(node)) owner = node[Number(step)]
    node = Array.isArray(node) ? node[Number(step)] : (node as Record<string, unknown>)?.[step]
    if (node === undefined || node === null) return
  }
  if (owner) {
    rows.add(owner)
    return
  }
  const holder = node as Record<string, unknown>
  const last = steps[steps.length - 1] as string
  const value = holder[last]
  if (Array.isArray(value)) {
    holder[last] = value.filter(
      (item) =>
        String(typeof item === 'object' && item ? (item as { id?: unknown }).id : item) !==
        String(id),
    )
  } else {
    // null, not left out: an update that omits a field keeps the stored value.
    holder[last] = null
  }
}

function dropRows(node: unknown, rows: Set<unknown>): void {
  if (Array.isArray(node)) {
    for (let i = node.length - 1; i >= 0; i--) {
      if (rows.has(node[i])) node.splice(i, 1)
      else dropRows(node[i], rows)
    }
  } else if (node && typeof node === 'object') {
    for (const value of Object.values(node)) dropRows(value, rows)
  }
}
