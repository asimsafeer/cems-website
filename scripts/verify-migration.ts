/**
 * Phase 3, task 10: compares the prototype's counts with what is in Payload and checks the rest of
 * the phase's rules. Read only. Exits 1 on any mismatch or violation.
 *
 *   pnpm migrate:verify
 *
 * Prints, in order: the counts table, broken relationships, content rule findings, published
 * records that use an image still needing clearing, and documents holding an unreviewed file.
 */
import 'dotenv/config'

import { getPayload } from 'payload'

import config from '@payload-config'

import { countChecks } from './lib/verifyCounts'
import {
  documentsWithoutReview,
  publishedUncleared,
  scanContent,
  walkRelations,
} from './lib/verify'

async function main() {
  const payload = await getPayload({ config })
  let failed = false

  const checks = await countChecks(payload)
  const width = Math.max(...checks.map((c) => c.label.length))
  console.log(`${'Check'.padEnd(width)}  Expected  Actual  Result`)
  for (const c of checks) {
    const ok = c.expected === c.actual
    if (!ok) failed = true
    console.log(
      `${c.label.padEnd(width)}  ${String(c.expected).padStart(8)}  ${String(c.actual).padStart(6)}  ${ok ? 'ok' : 'MISMATCH'}${c.note ? `   (${c.note})` : ''}`,
    )
  }
  console.log(
    `\n${checks.filter((c) => c.expected === c.actual).length} of ${checks.length} counts match.`,
  )

  const relations = await walkRelations(payload)
  console.log(`\nRelationships: ${relations.checked} checked, ${relations.broken.length} broken.`)
  for (const b of relations.broken.slice(0, 20))
    console.log(`  ${b.from} ${b.path} -> ${b.to} ${String(b.id)}`)
  if (relations.broken.length > 0) failed = true

  const content = await scanContent(payload)
  console.log(
    `\nContent rules: ${content.scanned} texts scanned, ${content.findings.length} findings.`,
  )
  for (const f of content.findings.slice(0, 20))
    console.log(`  ${f.where} ${f.field}: ${f.violation.message}`)
  if (content.findings.length > 0) failed = true

  const uncleared = await publishedUncleared(payload)
  console.log(`\nPublished content using an image that needs clearing: ${uncleared.length}.`)
  for (const u of uncleared.slice(0, 20))
    console.log(`  ${u.where} ${u.path} (media ${String(u.mediaId)})`)
  if (uncleared.length > 0) failed = true

  const unreviewed = await documentsWithoutReview(payload)
  console.log(`Documents with a file but no named reviewer: ${unreviewed.length}.`)
  for (const d of unreviewed) console.log(`  ${d}`)
  if (unreviewed.length > 0) failed = true

  console.log(failed ? '\nVERIFY FAILED' : '\nVERIFY OK')
  process.exit(failed ? 1 : 0)
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
