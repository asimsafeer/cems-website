/**
 * Fails when the database and the committed migrations disagree:
 *  - a migration file that has not run (pending), or
 *  - a migration recorded as run whose file is gone.
 * Run after `payload migrate` on an empty database in CI.
 *   pnpm check:migrations
 */
import 'dotenv/config'

import { getPayload } from 'payload'

import config from '@payload-config'
import { migrations } from '../migrations'

async function main() {
  const payload = await getPayload({ config })
  const { docs } = await payload.find({
    collection: 'payload-migrations',
    limit: 1000,
    pagination: false,
    depth: 0,
    overrideAccess: true,
  })
  const ran = new Set(docs.map((doc) => String(doc.name)))
  const files = new Set(migrations.map((migration) => migration.name))

  const pending = [...files].filter((name) => !ran.has(name))
  const orphaned = [...ran].filter((name) => !files.has(name))

  if (pending.length === 0 && orphaned.length === 0) {
    console.log(`check:migrations OK: ${files.size} migrations, none pending.`)
    return
  }
  if (pending.length > 0)
    console.error(`Pending migrations (not run on this database):\n  ${pending.join('\n  ')}`)
  if (orphaned.length > 0)
    console.error(`Recorded as run but missing from migrations/:\n  ${orphaned.join('\n  ')}`)
  process.exit(1)
}

main()
  .then(() => process.exit(0))
  .catch((error: unknown) => {
    console.error(error)
    process.exit(1)
  })
