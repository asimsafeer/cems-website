/**
 * Steps 1: media, issuers, goals, districts, clients, business shells, people, units, outreach
 * places and company milestones. Each step reads the extracted prototype data, maps tuples to named
 * fields and writes through `Migration.upsert`.
 */
import path from 'node:path'

import { sql } from '@payloadcms/db-postgres'

import { svgPathProblem } from '@/lib/integrity'

import { DISTRICT_NAMES } from '../../../data/district-names'
import { NEEDS_CONFIRMATION, PERSON_ALIASES } from '../../../data/people'
import type { Migration } from '../context'
import { BUSINESS_KINDS, copy, districts, mediaManifest, OUT, raw, type Kind } from '../data'
import {
  ISSUER_OF,
  parseGoal,
  parseGoalContribution,
  parseLocation,
  parseLogo,
  parseMilestone,
  parseUnit,
  sortYearOf,
} from '../tuples'

/** Media key (source path, or the path of a duplicate that was folded into it) to media id. */
const mediaIds = new WeakMap<Migration, Map<string, number | string>>()

export const mediaId = (m: Migration, assetPath: string): number | string => {
  const id = mediaIds.get(m)?.get(assetPath)
  if (id === undefined) throw new Error(`No media record for asset "${assetPath}"`)
  return id
}

export const slugOf = (text: string): string =>
  text
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')

type Execute = { execute: (query: unknown) => Promise<{ rows: { id: number }[] }> }

export async function importMedia(m: Migration): Promise<void> {
  const manifest = mediaManifest()
  const lookup = new Map<string, number | string>()
  mediaIds.set(m, lookup)
  const counts = { created: 0, updated: 0, unchanged: 0 }

  for (const record of manifest) {
    const data = {
      alt: record.decorative ? (record.alt ?? '') : (record.alt ?? ''),
      decorative: record.decorative,
      credit: record.credit,
      rights: record.rights,
      sourceNote: record.sourceNote,
      clearingOwner: record.clearingOwner,
      // Payload stores the centre when none is set, so write it rather than null.
      focalX: record.focal?.x ?? 50,
      focalY: record.focal?.y ?? 50,
    }
    const found = await m.payload.find({
      collection: 'media',
      where: { filename: { equals: record.filename } },
      limit: 1,
      depth: 0,
      overrideAccess: true,
      req: m.req,
      context: { disableRevalidate: true },
    })
    const existing = found.docs[0] as unknown as Record<string, unknown> | undefined
    let id: number | string
    if (existing) {
      id = existing.id as number
      const same = Object.entries(data).every(
        ([key, value]) => JSON.stringify(existing[key] ?? null) === JSON.stringify(value ?? null),
      )
      if (same) {
        counts.unchanged++
      } else {
        await m.payload.update({
          collection: 'media',
          id,
          data: data as never,
          overrideAccess: true,
          req: m.req,
          context: { disableRevalidate: true },
        })
        counts.updated++
      }
    } else if (m.flags.dryRun) {
      // A rehearsal must not upload: add a file-less row inside the transaction, rolled back later.
      const session = (
        m.payload.db as unknown as {
          sessions: Record<string, { db: Execute }>
        }
      ).sessions[String(await m.req?.transactionID)]
      if (!session) throw new Error('Dry run needs an open transaction')
      const result = await session.db.execute(sql`
        INSERT INTO "media" ("alt", "decorative", "credit", "rights", "source_note", "clearing_owner", "focal_x", "focal_y", "filename", "mime_type", "filesize", "width", "height", "updated_at", "created_at")
        VALUES (${data.alt}, ${data.decorative}, ${data.credit}, ${data.rights}, ${data.sourceNote}, ${data.clearingOwner}, ${data.focalX}, ${data.focalY}, ${record.filename}, ${record.mime}, ${record.bytes}, ${record.width}, ${record.height}, now(), now())
        RETURNING "id"`)
      id = (result.rows[0] as { id: number }).id
      counts.created++
    } else {
      const created = await m.payload.create({
        collection: 'media',
        data: data as never,
        filePath: path.join(OUT, 'images', record.filename),
        overrideAccess: true,
        req: m.req,
        context: { disableRevalidate: true },
      })
      id = created.id
      counts.created++
    }
    lookup.set(record.key, id)
    for (const alias of record.aliases) lookup.set(alias, id)
    if (record.rights === 'needs-clearing') m.uncleared.add(id)
  }
  m.counts.set('media', counts)
}

export async function importIssuers(m: Migration): Promise<void> {
  const filters = raw<Record<string, string>>('index', 'RF')
  m.omit(
    'Recognition issuers',
    'All',
    'The "All" filter chip is computed; it is not an issuer. The phase file counts 3 issuers; there are 2.',
  )
  for (const [code, issuer] of Object.entries(ISSUER_OF)) {
    if (!(code in filters)) throw new Error(`Issuer code ${code} is not in RF`)
    await m.upsert({
      collection: 'issuers',
      key: code,
      where: { key: { equals: issuer.key } },
      data: { key: issuer.key, label: issuer.label },
      label: issuer.label,
    })
  }
}

export async function importGoals(m: Migration): Promise<void> {
  const home = raw<unknown[]>('index', 'SDGS').map(parseGoal)
  const about = new Map(
    raw<unknown[]>('about', 'SDG')
      .map(parseGoalContribution)
      .map((g) => [g.number, g]),
  )
  for (const goal of home) {
    const detail = about.get(goal.number)
    if (!detail) throw new Error(`Goal ${goal.number} has no colour on the About page`)
    await m.upsert({
      collection: 'sdgs',
      key: String(goal.number),
      where: { number: { equals: goal.number } },
      data: {
        number: goal.number,
        name: goal.name,
        colour: detail.colour,
        icon: mediaId(m, `sdg-${goal.number}.svg`),
        showOnHome: true,
        order: goal.number,
      },
      label: `Goal ${goal.number}`,
    })
  }
}

export async function importDistricts(m: Migration): Promise<void> {
  for (const [index, d] of districts().entries()) {
    const problem = svgPathProblem(d.d)
    if (problem !== true) throw new Error(`District ${d.id}: ${problem}`)
    const renamed = DISTRICT_NAMES[d.id]
    if (renamed) {
      m.changes.push({
        path: `districts/${d.id}.name`,
        rule: 'district-name',
        before: d.name,
        after: renamed.name,
      })
    }
    await m.upsert({
      collection: 'districts',
      key: d.id,
      where: { code: { equals: d.id } },
      data: {
        name: renamed?.name ?? d.name,
        code: d.id,
        province: d.p,
        centroidX: d.cx,
        centroidY: d.cy,
        path: d.d,
      },
      label: d.id,
    })
    void index
  }
}

const WIDE_LOGOS = new Set(['lalazar', 'mimar', 'transpeshawar', 'kkia', 'ffc-energy', 'usaid'])

export async function importClients(m: Migration): Promise<void> {
  const logos = raw<unknown[]>('index', 'LOGOS').map(parseLogo)
  let order = 10
  for (const logo of logos) {
    await m.upsert({
      collection: 'clients',
      key: logo.id,
      where: { name: { equals: logo.name } },
      data: {
        name: logo.name,
        logo: mediaId(m, `logos/${logo.id}.png`),
        wordmarkOnly: false,
        wide: WIDE_LOGOS.has(logo.id),
        // Off until CEMS gives permission to show each logo (plan README section 5, item 2).
        showInBanner: false,
        order: (order += 10),
      },
    })
  }
  for (const name of raw<string[]>('index', 'WORDMARKS')) {
    await m.upsert({
      collection: 'clients',
      key: `wordmark-${slugOf(name)}`,
      where: { name: { equals: name } },
      data: { name, wordmarkOnly: true, wide: false, showInBanner: false, order: (order += 10) },
    })
  }
  m.flag(
    'Clients',
    'Poultry partner (rf.png)',
    "The prototype shows a placeholder name. CEMS to give the partner's full name.",
  )
  m.flag(
    'Clients',
    'English Biscuit Manufacturers (peek-freans.png)',
    'The logo file is Peek Freans; the prototype labels it "English Biscuit Manufacturers". CEMS to confirm.',
  )
  m.flag(
    'Clients',
    'All 29 clients',
    'Imported with "Show in the logo banner" off until CEMS gives permission to show each logo.',
  )
}

const BUSINESS_NAMES: Record<Kind, { name: string; shortName: string }> = {
  energy: { name: 'CEMS Energy', shortName: 'Energy' },
  mep: { name: 'CEMS MEP', shortName: 'MEP' },
  om: { name: 'CEMS O&M', shortName: 'O&M' },
  hospitality: { name: 'CEMS Hospitality', shortName: 'Hospitality' },
  poultry: { name: 'CEMS Poultry', shortName: 'Poultry' },
}

/** Minimal draft records, so places, milestones and projects can point at a business. Step "businesses" completes them. */
export async function importBusinessShells(m: Migration): Promise<void> {
  for (const [order, kind] of BUSINESS_KINDS.entries()) {
    await m.upsert({
      collection: 'businesses',
      key: kind,
      where: { kind: { equals: kind } },
      data: {
        kind,
        slug: kind,
        generateSlug: false,
        ...BUSINESS_NAMES[kind],
        order: (order + 1) * 10,
      },
      forceDraft: true,
    })
  }
}

type PersonDraft = {
  name: string
  title?: string
  bio?: string
  isLeader: boolean
  units: Set<string>
  order: number
}

/** Every person named anywhere in the prototype, merged by name. */
export function collectPeople(m: Migration): Map<string, PersonDraft> {
  const people = new Map<string, PersonDraft>()
  let order = 0
  const resolve = (name: string) => {
    const alias = PERSON_ALIASES[name]
    if (alias) m.flag('People', name, alias.note)
    return alias?.name ?? name
  }
  const touch = (
    rawName: string,
    patch: Partial<Omit<PersonDraft, 'name' | 'units' | 'order'>> & { unit?: string },
  ) => {
    const name = resolve(rawName)
    const person = people.get(name) ?? {
      name,
      isLeader: false,
      units: new Set<string>(),
      order: (order += 10),
    }
    if (patch.title && !person.title) person.title = patch.title
    if (patch.bio && !person.bio) person.bio = patch.bio
    if (patch.isLeader) person.isLeader = true
    if (patch.unit) person.units.add(patch.unit)
    people.set(name, person)
  }

  const director = raw<{ n: string; r: string }>('team', 'DIR')
  const ceo = raw<{ n: string; r: string }>('team', 'CEO')
  touch(director.n, { title: director.r, isLeader: true })
  touch(ceo.n, { title: ceo.r, isLeader: true })
  for (const row of raw<unknown[]>('team', 'UNITS')) {
    const unit = parseUnit(row)
    touch(unit.head, { title: unit.headTitle, isLeader: true, unit: unit.slug })
    for (const member of unit.members) touch(member.name, { title: member.title, unit: unit.slug })
  }
  for (const page of ['energy', 'mep', 'om'] as const) {
    const team = raw<{ team: [string, string, string, number | null][] }>(page, 'D').team
    for (const [name, title, bio] of team) touch(name, { title, bio, unit: page })
  }
  // Hotel and farm heads are described on their own pages rather than in a team list.
  const pageBio = (page: string, index: number) =>
    copy()[page]?.sections.find((s) => s.id === 'team')?.paragraphs[index]
  touch('Hamza Khan', { bio: pageBio('hospitality', 0) })
  touch('Dr Inam', { bio: pageBio('poultry', 0) })
  return people
}

export async function importPeople(m: Migration): Promise<void> {
  for (const person of collectPeople(m).values()) {
    const note = NEEDS_CONFIRMATION[person.name]
    if (note) m.flag('People', person.name, note)
    await m.upsert({
      collection: 'people',
      key: person.name,
      where: { name: { equals: person.name } },
      data: {
        name: person.name,
        title: person.title,
        bio: person.bio,
        isLeader: person.isLeader,
        // No photos or quotes are imported, so there is nothing to consent to yet.
        consentToPublish: false,
        needsConfirmation: Boolean(note),
        order: person.order,
      },
    })
  }
}

export async function importUnits(m: Migration): Promise<void> {
  const people = collectPeople(m)
  for (const [index, row] of raw<unknown[]>('team', 'UNITS').entries()) {
    const unit = parseUnit(row)
    const head = PERSON_ALIASES[unit.head]?.name ?? unit.head
    await m.upsert({
      collection: 'units',
      key: unit.slug,
      where: { slug: { equals: unit.slug } },
      data: {
        slug: unit.slug,
        name: unit.name,
        shortName: unit.shortName,
        group: unit.group,
        accentColour: unit.accentColour,
        description: unit.description,
        head: m.id('people', head),
        headTitle: unit.headTitle,
        staffCount: unit.staffCount,
        staffLabel: unit.staffLabel,
        ...(unit.business ? { business: m.id('businesses', unit.business) } : {}),
        order: (index + 1) * 10,
      },
    })
  }
  // Second pass: each person's units (people and units point at each other).
  const unitKeys = new Map(
    raw<unknown[]>('team', 'UNITS')
      .map(parseUnit)
      .map((u) => [u.slug, u.slug]),
  )
  for (const person of people.values()) {
    const slugs = [...person.units].filter((slug) => unitKeys.has(slug))
    if (slugs.length === 0) continue
    const note = NEEDS_CONFIRMATION[person.name]
    await m.upsert({
      collection: 'people',
      key: person.name,
      where: { name: { equals: person.name } },
      data: {
        name: person.name,
        title: person.title,
        bio: person.bio,
        isLeader: person.isLeader,
        consentToPublish: false,
        needsConfirmation: Boolean(note),
        order: person.order,
        units: slugs.map((slug) => m.id('units', slug)),
      },
    })
  }
}

export async function importOutreach(m: Migration): Promise<void> {
  for (const [index, row] of raw<unknown[]>('about', 'LOC').entries()) {
    const loc = parseLocation(row)
    await m.upsert({
      collection: 'locations',
      key: loc.name,
      where: { name: { equals: loc.name } },
      data: {
        name: loc.name,
        abroad: false,
        province: loc.province,
        districts: loc.districts.map((code) => m.id('districts', code)),
        highlights: loc.highlights.map((text) => ({ text })),
        outreach: true,
        order: (index + 1) * 10,
      },
    })
  }
}

export async function importCompanyMilestones(m: Migration): Promise<void> {
  for (const [index, row] of raw<unknown[]>('about', 'MS').entries()) {
    const ms = parseMilestone(row)
    await m.upsert({
      collection: 'milestones',
      key: `about-${ms.year}-${slugOf(ms.title)}`,
      where: { and: [{ year: { equals: ms.year } }, { title: { equals: ms.title } }] },
      data: {
        year: ms.year,
        sortYear: sortYearOf(ms.year),
        sortMonth: index + 1,
        title: ms.title,
        text: ms.text,
        major: ms.major,
        showOnAbout: true,
        ...(ms.business ? { business: m.id('businesses', ms.business) } : {}),
      },
    })
  }
}
