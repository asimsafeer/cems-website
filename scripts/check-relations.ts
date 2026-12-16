/** Walks every relationship of every record and reports the ones that point at nothing. Read only. */
import 'dotenv/config'

import { getPayload } from 'payload'

import config from '@payload-config'

import { walkRelations } from './lib/verify'

async function main() {
  const payload = await getPayload({ config })
  const { checked, broken } = await walkRelations(payload)
  console.log(`check:relations: ${checked} relationships checked, ${broken.length} broken.`)
  for (const b of broken) console.error(`  ${b.from} ${b.path} -> ${b.to} ${String(b.id)}`)
  process.exit(broken.length > 0 ? 1 : 0)
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
