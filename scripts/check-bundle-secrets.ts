/**
 * Fails if any secret value (or well-known key prefix) from the environment appears in the
 * client bundle (.next/static) or in other publicly served build output. Run after `pnpm build`.
 */
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'

import 'dotenv/config'

import type { envSchema } from '../src/env'

// Variables that must never reach a browser.
const SECRET_KEYS = [
  'DATABASE_URI',
  'DATABASE_URI_UNPOOLED',
  'PAYLOAD_SECRET',
  'CRON_SECRET',
  'PREVIEW_SECRET',
  'R2_ACCESS_KEY_ID',
  'R2_SECRET_ACCESS_KEY',
  'RESEND_API_KEY',
  'TURNSTILE_SECRET_KEY',
] as const satisfies readonly (keyof typeof envSchema.shape)[]

// Prefixes of real credentials from the services we use.
const KEY_PATTERNS: [string, RegExp][] = [
  ['Resend API key', /re_[A-Za-z0-9]{20,}/],
  ['Neon connection string', /postgres(?:ql)?:\/\/[^\s"'`]+@[^\s"'`]*neon\.tech/],
  ['Turnstile secret key', /0x4[A-Za-z0-9_-]{30,}/],
  ['AWS-style secret', /AKIA[0-9A-Z]{16}/],
]

function walk(dir: string, out: string[] = []): string[] {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name)
    if (statSync(full).isDirectory()) walk(full, out)
    else out.push(full)
  }
  return out
}

const roots = ['.next/static', 'public'].filter((dir) => {
  try {
    return statSync(dir).isDirectory()
  } catch {
    return false
  }
})
if (!roots.includes('.next/static')) {
  console.error('.next/static not found: run `pnpm build` first.')
  process.exit(1)
}

const files = roots
  .flatMap((dir) => walk(dir))
  .filter((file) => !/\.(png|jpe?g|webp|ico|woff2?|avif)$/.test(file))
const findings: string[] = []

for (const file of files) {
  const text = readFileSync(file, 'utf8')
  for (const key of SECRET_KEYS) {
    const value = process.env[key]
    if (value && value.length >= 8 && text.includes(value))
      findings.push(`${file}: contains the value of ${key}`)
  }
  for (const [label, pattern] of KEY_PATTERNS) {
    if (pattern.test(text)) findings.push(`${file}: matches ${label} pattern`)
  }
}

if (findings.length) {
  console.error(`Secret leak check FAILED:\n${findings.map((f) => `  - ${f}`).join('\n')}`)
  process.exit(1)
}
console.log(
  `check-bundle-secrets OK: ${files.length} files under ${roots.join(', ')} scanned, no secrets found.`,
)
