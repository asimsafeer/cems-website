/**
 * Content gate (README section 3.5 and 3.7), static part: no placeholder links, TODO/FIXME, "coming
 * soon", lorem ipsum, hard-coded sentences or content-rule breaches in the public page code.
 * The dead-link crawl runs against the built site in Playwright (tests/e2e/links.e2e.spec.ts),
 * which skips the pages later phases build (tests/helpers/problems.ts UNBUILT_ROUTES).
 *   pnpm check:content
 */
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'

import { type Finding, scanSource } from './lib/contentScan'

const root = process.cwd()

/** Page files and the components that render CMS content. */
const SCOPES = [
  'src/app/(frontend)/(site)/page.tsx',
  'src/app/(frontend)/(site)/about',
  'src/components/home',
  'src/components/about',
  'src/components/map',
  'src/components/business',
  'src/components/hospitality',
  'src/components/poultry',
  'src/components/projects',
  'src/app/(frontend)/(site)/projects',
  'src/app/(frontend)/(site)/case-studies',
  'src/app/(frontend)/documents',
  'src/lib/project-filters.ts',
  'src/lib/project-url.ts',
  'src/lib/project-growth.ts',
  'src/lib/project-search.ts',
  'src/lib/facility-tiles.ts',
  'src/app/(frontend)/(site)/businesses',
  'src/lib/solar.ts',
  'src/lib/gantt.ts',
  'src/lib/route.ts',
  'src/lib/businessTotals.ts',
  'src/lib/hotel-distances.ts',
  'src/lib/hotel-rooms.ts',
  'src/lib/poultry-stats.ts',
  'src/lib/poultry-labels.ts',
  'src/lib/reviews.ts',
  'src/lib/biosecurity.ts',
  'src/lib/hotelEnquiry.ts',
  'src/components/ui/Orbit.tsx',
  'src/lib/pages',
]

function walk(path: string, out: string[] = []): string[] {
  const full = join(root, path)
  if (statSync(full).isDirectory()) {
    for (const name of readdirSync(full)) walk(join(path, name), out)
  } else if (/\.tsx?$/.test(path)) {
    out.push(path)
  }
  return out
}

const findings: Finding[] = []
for (const scope of SCOPES) {
  for (const file of walk(scope)) {
    findings.push(...scanSource(file, readFileSync(join(root, file), 'utf8')))
  }
}

if (findings.length) {
  console.error('check:content found problems:')
  for (const f of findings) console.error(`  ${f.file}:${f.line}  [${f.rule}]  ${f.text}`)
  process.exit(1)
}
console.log(
  `check:content OK: ${SCOPES.length} scopes scanned, no placeholder, leftover or hard-coded copy.`,
)
