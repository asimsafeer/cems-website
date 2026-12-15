import config from '@payload-config'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import type { Field } from 'payload'
import { describe, expect, it } from 'vitest'

const doc = readFileSync(join(process.cwd(), 'docs/schema-map.md'), 'utf8')

/** Looks a field up by name through unnamed containers (rows, collapsibles, unnamed tabs). */
function findField(fields: Field[], name: string): Field | undefined {
  for (const field of fields) {
    if (field.type === 'tabs') {
      for (const tab of field.tabs) {
        if ('name' in tab && tab.name) {
          if (tab.name === name) return { type: 'group', name, fields: tab.fields } as Field
        } else {
          const found = findField(tab.fields, name)
          if (found) return found
        }
      }
      continue
    }
    if ('name' in field && field.name === name) return field
    if (!('name' in field && field.name) && 'fields' in field && Array.isArray(field.fields)) {
      const found = findField(field.fields, name)
      if (found) return found
    }
  }
  return undefined
}

function resolvePath(fields: Field[], path: string): boolean {
  let current = fields
  const segments = path.split('.')
  for (const [index, segment] of segments.entries()) {
    const field = findField(current, segment)
    if (!field) return false
    if (index === segments.length - 1) return true
    if (!('fields' in field) || !Array.isArray(field.fields)) return false
    current = field.fields
  }
  return true
}

const TOKEN = /`([cg]):([a-z-]+)(?:\/([A-Za-z0-9_.]+))?`/g

const targets = [...doc.matchAll(TOKEN)].map((m) => ({
  kind: m[1] as 'c' | 'g',
  slug: m[2] as string,
  path: m[3],
  raw: m[0],
}))

describe('docs/schema-map.md', () => {
  it('names plenty of targets', () => {
    expect(targets.length).toBeGreaterThan(200)
  })

  it('every collection, global and field it names exists in the Payload config', async () => {
    const built = await config
    const missing: string[] = []
    for (const target of targets) {
      const owner =
        target.kind === 'c'
          ? built.collections.find((c) => c.slug === target.slug)
          : built.globals.find((g) => g.slug === target.slug)
      if (!owner) {
        missing.push(`${target.raw}: no such ${target.kind === 'c' ? 'collection' : 'global'}`)
        continue
      }
      if (target.path && !resolvePath(owner.fields, target.path))
        missing.push(`${target.raw}: no such field`)
    }
    expect(missing).toEqual([])
  })

  it('lists every dropped item with a reason', () => {
    const rows = doc.split('\n').filter((line) => /\| dropped \|/.test(line))
    expect(rows.length).toBeGreaterThanOrEqual(7)
    for (const row of rows) {
      const notes = row.split('|').at(-2)?.trim() ?? ''
      expect(notes.length, row).toBeGreaterThan(10)
    }
  })

  it('maps every collection the plan lists, except lookups that are only mapped through others', async () => {
    const built = await config
    const mapped = new Set(targets.filter((t) => t.kind === 'c').map((t) => t.slug))
    const expected = [
      'businesses',
      'projects',
      'case-studies',
      'documents',
      'people',
      'units',
      'milestones',
      'recognitions',
      'issuers',
      'clients',
      'districts',
      'locations',
      'sdgs',
      'rooms',
      'facilities',
      'differentiators',
      'experiences',
      'packages',
      'reviews',
      'kalam-places',
      'kalam-distances',
      'farms',
      'biosecurity-zones',
      'environment-items',
      'cycle-steps',
      'faqs',
      'jobs',
      'enquiries',
      'applications',
      'redirects',
    ]
    expect(expected.filter((slug) => !mapped.has(slug))).toEqual([])
    expect(expected.filter((slug) => !built.collections.some((c) => c.slug === slug))).toEqual([])
  })
})
