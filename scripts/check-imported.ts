/**
 * Runs the content rules (contract values, PO numbers, personal emails, "74M", BRT on Energy, partner
 * names on BRT work) over every text in the database, drafts included. Read only.
 */
import 'dotenv/config'

import { getPayload } from 'payload'

import config from '@payload-config'

import { scanContent } from './lib/verify'

async function main() {
  const payload = await getPayload({ config })
  const { scanned, findings } = await scanContent(payload)
  console.log(`check:imported: ${scanned} texts scanned, ${findings.length} findings.`)
  for (const f of findings) console.error(`  ${f.where} ${f.field}: ${f.violation.message}`)
  process.exit(findings.length > 0 ? 1 : 0)
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
