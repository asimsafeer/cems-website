/**
 * Writes the list of addresses Lighthouse CI audits: every template once. The project and case
 * study are the first published ones in the database. Run before `pnpm lighthouse:ci`.
 */
import 'dotenv/config'

import { mkdirSync, writeFileSync } from 'node:fs'

import { getPayload } from 'payload'

import config from '@payload-config'

const FIXED = [
  '/',
  '/about',
  '/businesses/energy',
  '/businesses/mep',
  '/businesses/om',
  '/businesses/hospitality',
  '/businesses/poultry',
  '/projects',
  '/team',
  '/careers',
  '/contact',
  '/privacy',
  '/no-such-page/at-all',
]

async function first(
  payload: Awaited<ReturnType<typeof getPayload>>,
  collection: 'projects' | 'case-studies',
) {
  const { docs } = await payload.find({
    collection,
    depth: 0,
    limit: 1,
    where: { _status: { equals: 'published' } },
    select: { slug: true },
  })
  return (docs[0] as { slug?: string } | undefined)?.slug
}

async function main() {
  const payload = await getPayload({ config })
  const project = await first(payload, 'projects')
  const study = await first(payload, 'case-studies')
  const urls = [
    ...FIXED,
    ...(project ? [`/projects/${project}`] : []),
    ...(study ? [`/case-studies/${study}`] : []),
  ]
  mkdirSync('.lighthouseci', { recursive: true })
  writeFileSync('.lighthouseci/urls.json', JSON.stringify(urls, null, 2))
  console.log(`Lighthouse will audit ${urls.length} pages:\n${urls.join('\n')}`)
  process.exit(0)
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
