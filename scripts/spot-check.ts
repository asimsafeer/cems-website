/**
 * Picks 20 records at random (the same 20 each time: the seed is fixed) and writes the prototype's
 * row beside what is stored, for a person to compare by hand and tick (phase 3 acceptance).
 *
 *   pnpm spot-check            writes docs/spot-check.md
 */
import 'dotenv/config'

import fs from 'node:fs'
import path from 'node:path'

import { getPayload } from 'payload'

import config from '@payload-config'

import { districts, raw } from './lib/migrate/data'
import { normaliseText } from './lib/migrate/normalise'
import { projectKey, projectsFromPrototype } from './lib/migrate/steps/content'

// A small fixed-seed generator, so the sample does not change between runs.
let seed = 20261216
const next = () => (seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296
const pick = <T>(rows: T[]): T => rows[Math.floor(next() * rows.length)] as T

const clip = (value: unknown, n = 260) => {
  const text = typeof value === 'string' ? value : JSON.stringify(value)
  return text.length > n ? `${text.slice(0, n - 1)}…` : text
}
const cell = (value: unknown) => clip(value).replaceAll('|', '/').replaceAll('\n', ' ')

type Probe = { kind: string; prototype: unknown; stored: () => Promise<unknown> }

async function main() {
  const payload = await getPayload({ config })
  const one = async (collection: string, where: object) =>
    (
      await payload.find({
        collection: collection as never,
        where: where as never,
        depth: 0,
        limit: 1,
        draft: true,
        overrideAccess: true,
      })
    ).docs[0]
  const probes: Probe[] = []

  const projects = projectsFromPrototype()
  for (let i = 0; i < 7; i++) {
    const p = pick(projects)
    probes.push({
      kind: 'Project',
      prototype: {
        title: p.title,
        client: p.client,
        place: p.place,
        year: p.year,
        sector: p.sector,
        regions: p.regions,
      },
      stored: async () => {
        const d = (await one('projects', { slug: { equals: projectKey(p.title) } })) as
          Record<string, unknown> | undefined
        return (
          d && {
            title: d.title,
            client: d.client,
            place: d.place,
            year: d.year,
            sector: d.sector,
            regions: d.regions,
            businesses: d.businesses,
          }
        )
      },
    })
  }
  for (const [name, rows] of [
    ['Person', raw<{ n?: string }[]>('team', 'UNITS')],
    ['Milestone', raw<unknown[][]>('about', 'MS')],
    ['Place', raw<unknown[][]>('about', 'LOC')],
    ['Recognition', raw<{ t: string }[]>('index', 'REC')],
    ['Room', raw<{ n: string }[]>('hospitality', 'ROOMS')],
    ['Farm', raw<{ n: string }[]>('poultry', 'FARMS')],
    ['Package', raw<unknown[][]>('hospitality', 'PKG')],
    ['Distance', raw<unknown[][]>('hospitality', 'DIST')],
    ['Facility', raw<unknown[][]>('hospitality', 'FAC')],
    ['Client logo', raw<unknown[][]>('index', 'LOGOS')],
    ['Document', raw<unknown[][]>('projects', 'DOCS')],
    ['District', districts()],
    ['Case study', raw<{ t: string }[]>('projects', 'CASES')],
  ] as [string, unknown[]][]) {
    const row = pick(rows) as never
    const stored = async (): Promise<unknown> => {
      const find = async (collection: string, field: string, value: string) =>
        one(collection, { [field]: { equals: normaliseText(value).value } })
      switch (name) {
        case 'Person':
          return find('people', 'name', (row as { head: string }).head)
        case 'Milestone':
          return find('milestones', 'title', (row as string[])[1] as string)
        case 'Place':
          return find('locations', 'name', (row as string[])[0] as string)
        case 'Recognition':
          return find('recognitions', 'title', (row as { t: string }).t)
        case 'Room':
          return find('rooms', 'name', (row as { n: string }).n)
        case 'Farm':
          return find('farms', 'name', (row as { n: string }).n)
        case 'Package':
          return find('packages', 'name', (row as string[])[1] as string)
        case 'Distance':
          return find('kalam-distances', 'place', (row as string[])[0] as string)
        case 'Facility':
          return find('facilities', 'name', (row as string[])[1] as string)
        case 'Client logo':
          return find('clients', 'name', (row as string[])[1] as string)
        case 'Document':
          return one('documents', { title: { contains: (row as string[])[0] as string } })
          return find('documents', 'internalNotes', 'x').then(() =>
            one('documents', { title: { contains: (row as string[])[0] as string } }),
          )
        case 'Case study':
          return find('case-studies', 'title', (row as { t: string }).t)
        default:
          return find('districts', 'code', (row as { id: string }).id)
      }
    }
    probes.push({ kind: name, prototype: row, stored })
  }
  const sample = probes.slice(0, 20)
  const lines = [
    '# Spot check: 20 records against the prototype',
    '',
    'Generated by `pnpm spot-check` (a fixed sample). Compare each pair by hand and tick it. A difference is fine only if `docs/content-changes.md` lists it.',
    '',
    '| # | Record | Prototype | Stored | Checked |',
    '| --- | --- | --- | --- | --- |',
  ]
  for (const [i, probe] of sample.entries()) {
    const stored = (await probe.stored()) as Record<string, unknown> | undefined
    const view = stored
      ? Object.fromEntries(
          Object.entries(stored)
            .filter(
              ([k]) => !['id', 'createdAt', 'updatedAt', '_status', 'order', 'sizes'].includes(k),
            )
            .slice(0, 8),
        )
      : 'NOT FOUND'
    lines.push(`| ${i + 1} | ${probe.kind} | ${cell(probe.prototype)} | ${cell(view)} | [ ] |`)
  }
  fs.writeFileSync(
    path.resolve(import.meta.dirname, '../docs/spot-check.md'),
    `${lines.join('\n')}\n`,
  )
  process.stdout.write(`Wrote docs/spot-check.md (${sample.length} records)\n`)
  process.exit(0)
}
main().catch((e) => {
  console.error(e)
  process.exit(1)
})
