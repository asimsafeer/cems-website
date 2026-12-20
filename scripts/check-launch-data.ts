/**
 * Launch data completeness (plan Phase 10, task 3). READ ONLY: it never writes to the database, so
 * it is safe to run against production. Fails when anything that blocks launch is left:
 *   - documents that are not redaction-checked, or published without it
 *   - images still marked "needs clearing"
 *   - projects with no business
 *   - people with a photo or quote but no consent to publish
 *   - figures still waiting for CEMS to confirm
 *   - open jobs past their closing date that are still marked open
 * Intentionally blank fields (project year, project client) are counted and listed, not failed.
 *
 *   pnpm check:launch            prints the report, exits 1 on a blocker
 *   pnpm check:launch --write    also writes docs/launch-data-report.md
 */
import 'dotenv/config'

import { writeFileSync } from 'node:fs'

import { getPayload, type Where } from 'payload'

import config from '@payload-config'

type Row = { label: string; count: number; blocker: boolean; examples: string[] }

async function main() {
  const payload = await getPayload({ config })
  const rows: Row[] = []
  const add = async (
    label: string,
    blocker: boolean,
    collection: Parameters<typeof payload.find>[0]['collection'],
    where: Parameters<typeof payload.find>[0]['where'],
    name: (doc: Record<string, unknown>) => string,
  ) => {
    const result = await payload.find({
      collection,
      where,
      depth: 0,
      limit: 8,
      pagination: true,
      overrideAccess: true,
      draft: true,
    })
    rows.push({
      label,
      blocker,
      count: result.totalDocs,
      examples: result.docs.map((d) => name(d as unknown as Record<string, unknown>)),
    })
  }
  const title = (d: Record<string, unknown>) => String(d.title ?? d.name ?? d.filename ?? d.id)

  await add(
    'Documents not redaction-checked',
    true,
    'documents',
    { redactionChecked: { not_equals: true } },
    title,
  )
  await add(
    'Images that still need clearing',
    true,
    'media',
    { rights: { equals: 'needs-clearing' } },
    (d) => String(d.filename ?? d.id),
  )
  await add('Projects with no business', true, 'projects', { businesses: { exists: false } }, title)
  await add(
    'People with a photo or quote but no consent to publish',
    true,
    'people',
    {
      and: [
        { consentToPublish: { not_equals: true } },
        { or: [{ photo: { exists: true } }, { quote: { exists: true } }] },
      ],
    },
    title,
  )
  await add(
    'Open jobs past their closing date',
    false,
    'jobs',
    { and: [{ open: { equals: true } }, { closes: { less_than: new Date().toISOString() } }] },
    title,
  )

  const stats = (await payload.findGlobal({ slug: 'stats', depth: 0, overrideAccess: true })) as {
    items?: { needsConfirmation?: boolean | null; label?: string | null; key?: string | null }[]
  }
  const pending = (stats.items ?? []).filter((item) => item.needsConfirmation)
  rows.push({
    label: 'Figures waiting for CEMS to confirm',
    blocker: true,
    count: pending.length,
    examples: pending.map((item) => String(item.label ?? item.key ?? 'figure')),
  })

  for (const [label, where] of [
    [
      'Projects without a year (intentionally blank until CEMS fills in)',
      { year: { exists: false } },
    ],
    [
      'Projects without a client (intentionally blank until CEMS fills in)',
      { or: [{ client: { exists: false } }, { client: { equals: '' } }] },
    ],
  ] as [string, Where][]) {
    const n = await payload.count({ collection: 'projects', where, overrideAccess: true })
    rows.push({ label, blocker: false, count: n.totalDocs, examples: [] })
  }

  const blockers = rows.filter((r) => r.blocker && r.count > 0)
  const lines = [
    '# Launch data report',
    '',
    `Generated ${new Date().toISOString()} by \`pnpm check:launch\` (read only).`,
    '',
    '| Check | Count | Blocks launch |',
    '|---|---|---|',
    ...rows.map(
      (r) =>
        `| ${r.label} | ${r.count} | ${r.blocker ? (r.count > 0 ? '**yes**' : 'no (clear)') : 'no (listed)'} |`,
    ),
    '',
    ...rows
      .filter((r) => r.count > 0 && r.examples.length > 0)
      .flatMap((r) => [
        `**${r.label}** (first ${r.examples.length}): ${r.examples.join('; ')}`,
        '',
      ]),
    blockers.length === 0 ? 'Nothing blocks launch.' : `${blockers.length} check(s) block launch.`,
    '',
    'Owner for each intentionally blank field: ____________________ (CEMS to name one).',
    '',
  ]
  const report = lines.join('\n')
  console.log(report)
  if (process.argv.includes('--write')) writeFileSync('docs/launch-data-report.md', report)
  process.exit(blockers.length === 0 ? 0 : 1)
}

main().catch((error) => {
  console.error(error)
  process.exit(2)
})
