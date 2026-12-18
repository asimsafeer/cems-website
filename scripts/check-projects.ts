/**
 * Phase 7 data gate, run against a database that holds the real content (for example `cems_final`):
 *
 *   DATABASE_URI=.../cems_final pnpm check:projects
 *
 * - every published project and story has the fields its page needs (no empty shell);
 * - the content rules hold on every project and story (no contract values, PO numbers, personal
 *   emails; BRT work names only TransPeshawar, no partner or joint venture, and sits under O&M);
 * - the numbers on the case studies match the data they come from (599 MW = 440 + 110 + 37 + 11.8,
 *   92 = 16 + 76, 768,000 = 128,000 x 6). Numbers an editor typed are listed as such.
 */
import 'dotenv/config'

import { getPayload } from 'payload'

import config from '@payload-config'

import { type CaseCheckInput, checkCaseNumbers, textProblems } from '../src/lib/case-checks'
import { lexicalToText } from '../src/lib/contentRules'

const num = (value: unknown): number | null => {
  const n = Number(String(value ?? '').replaceAll(',', ''))
  return value === undefined || value === null || value === '' || !Number.isFinite(n) ? null : n
}

async function main() {
  const payload = await getPayload({ config })
  const published = { _status: { equals: 'published' } } as const
  const [projects, cases, businesses, farms, stats] = await Promise.all([
    payload.find({
      collection: 'projects',
      where: published,
      depth: 0,
      limit: 2000,
      pagination: false,
    }),
    payload.find({
      collection: 'case-studies',
      where: published,
      depth: 1,
      limit: 50,
      pagination: false,
    }),
    payload.find({ collection: 'businesses', depth: 0, limit: 20, pagination: false }),
    payload.find({ collection: 'farms', depth: 0, limit: 20, pagination: false }),
    payload.findGlobal({ slug: 'stats', depth: 0 }),
  ])
  const kind = new Map(businesses.docs.map((b) => [b.id, b.kind as string]))
  const problems: string[] = []

  const projectRows: CaseCheckInput['projects'] = []
  for (const p of projects.docs) {
    const keys = (p.businesses ?? [])
      .map((b) => kind.get(typeof b === 'number' ? b : (b as { id: number }).id))
      .filter((k): k is string => Boolean(k))
    if (!p.slug) problems.push(`Project "${p.title}" has no slug.`)
    if (keys.length === 0)
      problems.push(`Project "${p.title}" has no business, so it cannot be listed.`)
    const text = [
      lexicalToText(p.scope),
      ...(p.sites ?? []).map((s) => s.name),
      p.place,
      p.yearLabel,
    ]
      .filter(Boolean)
      .join('\n')
    for (const message of textProblems({
      title: p.title,
      client: p.client ?? '',
      text,
      businesses: keys,
    }))
      problems.push(`Project "${p.title}": ${message}`)
    projectRows.push({
      title: p.title,
      sector: p.sector ?? '',
      businesses: keys,
      figure: num(p.figure?.value),
    })
  }

  const caseFigures: CaseCheckInput['caseFigures'] = {}
  let tiles: CaseCheckInput['tiles'] = []
  for (const c of cases.docs) {
    const business =
      typeof c.business === 'object' && c.business ? kind.get(c.business.id) : undefined
    if (!c.slug) problems.push(`Story "${c.title}" has no slug.`)
    if (!c.stages?.length)
      problems.push(`Story "${c.title}" has no stages, so its page would be thin.`)
    const text = [
      lexicalToText(c.intro),
      ...(c.stages ?? []).map((s) => `${s.label}\n${s.text}`),
    ].join('\n')
    for (const message of textProblems({
      title: c.title,
      client: '',
      text,
      businesses: business ? [business] : [],
    }))
      problems.push(`Story "${c.title}": ${message}`)
    caseFigures[c.tabLabel] = (c.figures ?? []).map((f) => ({
      value: num(f.value) ?? Number.NaN,
      label: f.label ?? '',
    }))
    if (c.tabLabel === 'UNHCR solarisation')
      tiles = (c.tiles ?? []).map((t) => ({ label: t.label, count: t.count }))
  }

  const results = checkCaseNumbers({
    projects: projectRows,
    farms: farms.docs.map((f) => ({
      birdsPerFlock: f.birdsPerFlock ?? 0,
      flocksPerYear: f.flocksPerYear ?? 0,
    })),
    stats: Object.fromEntries((stats.items ?? []).map((i) => [i.key, i.value])),
    caseFigures,
    tiles,
  })
  for (const r of results) {
    console.log(`${r.ok ? 'ok     ' : 'FAILED '} [${r.basis}] ${r.id}: ${r.detail}`)
    if (!r.ok) problems.push(`Number check failed: ${r.id}`)
  }
  console.log(`${projects.totalDocs} projects and ${cases.totalDocs} stories checked.`)

  if (problems.length) {
    console.error('check:projects found problems:')
    for (const p of problems) console.error(`  ${p}`)
    process.exit(1)
  }
  console.log('check:projects OK')
  process.exit(0)
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
