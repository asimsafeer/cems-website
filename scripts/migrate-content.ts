/**
 * Phase 3, task 2: imports the extracted prototype content into Payload through the Local API.
 *
 *   pnpm migrate:content --dry-run          rehearse everything inside a transaction that is rolled back
 *   pnpm migrate:content --draft            import everything as drafts (nothing is published)
 *   pnpm migrate:content                    import, then publish what the rights gate allows
 *   pnpm migrate:content --only people      run one step (and the steps before it, which change nothing once imported)
 *   pnpm migrate:content --target preview   run against the Neon preview database
 *   pnpm migrate:content --target production --confirm-production
 *                                           run against production (needs the production env files loaded; see the guard)
 *
 * Idempotent: records are found by a stable key and rewritten only when they differ, so a second run
 * changes nothing. Relationships resolve through keys, never by title.
 */
import 'dotenv/config'

import fs from 'node:fs'
import path from 'node:path'
import { parseArgs } from 'node:util'

import dotenv from 'dotenv'
import { createLocalReq, getPayload, initTransaction, killTransaction } from 'payload'

import config from '@payload-config'

import { Migration } from './lib/migrate/context'
import { assertMayMigrate, type Target } from './lib/migrate/guard'
import { renderContentChanges } from './lib/migrate/report'
import { STEPS } from './lib/migrate/steps'

const ROOT = path.resolve(import.meta.dirname, '..')

const { values } = parseArgs({
  options: {
    'dry-run': { type: 'boolean', default: false },
    draft: { type: 'boolean', default: false },
    only: { type: 'string' },
    target: { type: 'string', default: 'local' },
    'confirm-production': { type: 'boolean', default: false },
    help: { type: 'boolean', default: false },
  },
})

if (values.help) {
  console.log(fs.readFileSync(new URL(import.meta.url), 'utf8').split('*/')[0])
  process.exit(0)
}

const target = values.target as Target
if (target !== 'local' && target !== 'preview' && target !== 'production')
  throw new Error('--target must be local, preview or production')

/** Hosts and buckets of production, read from the git-ignored env files. Never printed. */
function productionFacts() {
  const read = (file: string) => {
    const full = path.join(ROOT, file)
    return fs.existsSync(full) ? dotenv.parse(fs.readFileSync(full)) : {}
  }
  const db = read('.env.neon-production')
  const r2 = read('.env.r2-production')
  const hosts = [db.DATABASE_URI, db.DATABASE_URI_UNPOOLED]
    .filter((u): u is string => Boolean(u) && URL.canParse(u as string))
    .map((u) => new URL(u).hostname)
    .flatMap((host) => [host, host.replace('-pooler', '')])
  return { productionHosts: hosts, productionBuckets: [r2.R2_BUCKET].filter(Boolean) as string[] }
}

assertMayMigrate(
  {
    ...process.env,
    ...productionFacts(),
    confirmProduction: Boolean(values['confirm-production']),
  },
  target,
)

const only = values.only ? values.only.split(',').map((s) => s.trim()) : null
if (only) {
  const known = new Set(STEPS.flatMap((s) => [s.name, ...s.collections]))
  const unknown = only.filter((name) => !known.has(name))
  if (unknown.length > 0)
    throw new Error(`Unknown step: ${unknown.join(', ')}. Known: ${[...known].join(', ')}`)
}

async function main() {
  const payload = await getPayload({ config })
  const dryRun = Boolean(values['dry-run'])
  const req = dryRun ? await createLocalReq({}, payload) : undefined
  if (req) await initTransaction(req)

  const m = new Migration(payload, { dryRun, draft: Boolean(values.draft), only }, req)
  const last = only
    ? Math.max(
        ...STEPS.map((s, i) =>
          only.includes(s.name) || s.collections.some((c) => only.includes(c)) ? i : -1,
        ),
      )
    : STEPS.length - 1

  try {
    for (const step of STEPS.slice(0, last + 1)) {
      const started = Date.now()
      await step.run(m)
      console.log(`  ${step.name.padEnd(16)} ${((Date.now() - started) / 1000).toFixed(1)}s`)
    }
  } finally {
    if (req) await killTransaction(req) // rolls back: a dry run never writes
  }

  console.log(
    `\n${dryRun ? 'DRY RUN (rolled back)' : values.draft ? 'IMPORTED AS DRAFTS' : 'IMPORTED AND PUBLISHED'}`,
  )
  console.log('collection'.padEnd(24), 'created updated unchanged')
  for (const [name, c] of [...m.counts].sort()) {
    console.log(
      name.padEnd(24),
      String(c.created).padStart(7),
      String(c.updated).padStart(7),
      String(c.unchanged).padStart(9),
    )
  }
  console.log(
    `\n${m.changes.length} wording changes, ${m.flagged.length} flagged for CEMS, ${m.omitted.length} left out`,
  )

  if (!only) {
    fs.writeFileSync(
      path.join(ROOT, 'docs/content-changes.md'),
      renderContentChanges({ changes: m.changes, flagged: m.flagged, omitted: m.omitted }),
    )
    console.log('Wrote docs/content-changes.md')
  }
  process.exit(0)
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
