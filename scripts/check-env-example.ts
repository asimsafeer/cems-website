/**
 * Compares .env.example with the variables the code reads. Fails on any difference:
 * a variable read but undocumented, or documented but never read.
 *   pnpm check:env
 */
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'

import { envSchema } from '../src/env'

const root = process.cwd()

// Provided by Vercel / Node / Next / CI, never set by us.
const PLATFORM_VARS = new Set([
  'CI',
  'NEXT_PHASE',
  'NEXT_RUNTIME',
  'NODE_ENV',
  'NODE_OPTIONS',
  'VERCEL',
  'VERCEL_ENV',
  'VERCEL_GIT_COMMIT_SHA',
  'VERCEL_URL',
])

const SCAN_DIRS = ['src', 'scripts', 'tests']
const SCAN_FILES = [
  'next-sitemap.config.cjs',
  'next.config.ts',
  'playwright.config.ts',
  'vitest.config.mts',
  'vitest.setup.ts',
]
const EXTENSIONS = /\.(ts|tsx|mts|js|mjs|cjs)$/

function walk(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name)
    if (statSync(full).isDirectory()) {
      if (name === 'node_modules' || name === '.next') continue
      walk(full, out)
    } else if (EXTENSIONS.test(name) && !name.endsWith('.d.ts')) {
      out.push(full)
    }
  }
  return out
}

const files = [
  ...SCAN_DIRS.flatMap((dir) => walk(join(root, dir))),
  ...SCAN_FILES.map((file) => join(root, file)),
].filter((file) => !file.endsWith('check-env-example.ts'))

const used = new Set<string>(Object.keys(envSchema.shape))
for (const file of files) {
  const source = readFileSync(file, 'utf8')
  for (const match of source.matchAll(/process\.env\.([A-Z][A-Z0-9_]*)/g)) {
    const name = match[1]
    if (name && !PLATFORM_VARS.has(name)) used.add(name)
  }
}

const documented = new Set<string>(
  readFileSync(join(root, '.env.example'), 'utf8')
    .split('\n')
    .map((line) => /^([A-Z][A-Z0-9_]*)=/.exec(line)?.[1])
    .filter((name): name is string => Boolean(name)),
)

const undocumented = [...used].filter((name) => !documented.has(name)).sort()
const unused = [...documented].filter((name) => !used.has(name)).sort()

if (undocumented.length || unused.length) {
  if (undocumented.length)
    console.error(`Read by code but missing from .env.example: ${undocumented.join(', ')}`)
  if (unused.length) console.error(`In .env.example but never read by code: ${unused.join(', ')}`)
  process.exit(1)
}

console.log(
  `check:env OK: ${documented.size} variables in .env.example match the code (${files.length} files scanned, ${relative(root, join(root, '.env.example'))}).`,
)
