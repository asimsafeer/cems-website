/**
 * Checks the shape of a PRODUCTION environment before launch (plan Phase 10, task 7). Reads
 * process.env only, prints each finding, never prints a secret value. Run it with the production
 * variables loaded, for example from `vercel env pull .env.production.local`:
 *
 *   pnpm check:production .env.production.local
 *
 * Exit 1 if any check fails.
 */
import { readFileSync } from 'node:fs'

const file = process.argv[2]
const env: Record<string, string | undefined> = { ...process.env }
if (file) {
  for (const line of readFileSync(file, 'utf8').split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/)
    if (match) env[match[1] as string] = (match[2] as string).replace(/^["']|["']$/g, '')
  }
}

const problems: string[] = []
const ok: string[] = []
const check = (pass: boolean, good: string, bad: string) =>
  pass ? ok.push(good) : problems.push(bad)
const get = (name: string) => env[name] ?? ''

const placeholder =
  /ci-only|ci-unconfigured|local-unconfigured|changeme|example|test|placeholder|xxxx|1x0{10,}/i

check(
  /^https:\/\/[^/]+$/.test(get('NEXT_PUBLIC_SERVER_URL')),
  'NEXT_PUBLIC_SERVER_URL is an https origin',
  'NEXT_PUBLIC_SERVER_URL must be the https site address with no trailing slash',
)
check(
  !/localhost|127\.0\.0\.1/.test(get('NEXT_PUBLIC_SERVER_URL')),
  'site URL is not local',
  'site URL points at localhost',
)
for (const name of ['PAYLOAD_SECRET', 'CRON_SECRET', 'PREVIEW_SECRET', 'IP_HASH_SALT']) {
  const value = get(name)
  const min = name === 'PAYLOAD_SECRET' ? 32 : 24
  check(
    value.length >= min && !placeholder.test(value),
    `${name} is set and looks generated`,
    `${name} is missing, too short (min ${min}) or a placeholder`,
  )
}
const secrets = ['PAYLOAD_SECRET', 'CRON_SECRET', 'PREVIEW_SECRET', 'IP_HASH_SALT']
  .map(get)
  .filter(Boolean)
check(
  new Set(secrets).size === secrets.length,
  'the four secrets are all different',
  'two secrets share a value',
)
check(
  get('ALLOW_FIRST_USER') !== 'true',
  'first-user sign-up is closed',
  'ALLOW_FIRST_USER=true: remove it once the admin accounts exist',
)
check(
  get('ENABLE_COMPONENT_LAB') !== '1',
  'component lab is off',
  'ENABLE_COMPONENT_LAB=1 must not be set in production',
)
check(
  Boolean(get('R2_PRIVATE_BUCKET')) && get('R2_PRIVATE_BUCKET') !== get('R2_BUCKET'),
  'CVs go to their own private bucket',
  'R2_PRIVATE_BUCKET is empty or the same as R2_BUCKET: CVs would sit in the publicly served bucket',
)
check(
  !get('CV_CAPTURE'),
  'CV capture is off (CVs go to R2)',
  'CV_CAPTURE is set: CV files would not be stored',
)
check(
  !get('EMAIL_CAPTURE'),
  'email capture is off (real emails are sent)',
  'EMAIL_CAPTURE is set: no email would be sent',
)
check(
  get('DATABASE_PUSH') !== 'true',
  'schema push is off',
  'DATABASE_PUSH=true: production must use migrations only',
)
check(
  /neon\.tech|neon\.build/.test(get('DATABASE_URI')) && /pooler/.test(get('DATABASE_URI')),
  'DATABASE_URI is a pooled Neon URL',
  'DATABASE_URI should be the pooled Neon connection string',
)
check(
  /neon\.tech|neon\.build/.test(get('DATABASE_URI_UNPOOLED')) &&
    !/pooler/.test(get('DATABASE_URI_UNPOOLED')),
  'DATABASE_URI_UNPOOLED is the direct Neon URL',
  'DATABASE_URI_UNPOOLED should be the direct (not pooled) Neon connection string',
)
check(
  /^https:\/\//.test(get('R2_PUBLIC_URL')) && !/localhost/.test(get('R2_PUBLIC_URL')),
  'R2_PUBLIC_URL is https',
  'R2_PUBLIC_URL must be the public https media domain',
)
for (const name of [
  'R2_BUCKET',
  'R2_ENDPOINT',
  'R2_ACCESS_KEY_ID',
  'R2_SECRET_ACCESS_KEY',
  'RESEND_API_KEY',
  'TURNSTILE_SITE_KEY',
  'TURNSTILE_SECRET_KEY',
]) {
  check(
    Boolean(get(name)) && !placeholder.test(get(name)),
    `${name} is set`,
    `${name} is missing or a test/placeholder value`,
  )
}
check(
  /^1x0+AA$/.test(get('TURNSTILE_SITE_KEY')) === false &&
    !/^[123]x0/.test(get('TURNSTILE_SECRET_KEY')),
  'Turnstile keys are not Cloudflare test keys',
  'Turnstile keys are Cloudflare test keys: create a production widget for the live domain',
)
const from = get('EMAIL_FROM')
check(
  /^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(from) && !/\.invalid$|example\./.test(from),
  'EMAIL_FROM is on a real domain',
  'EMAIL_FROM is missing or a placeholder',
)

for (const line of ok) console.log(`ok    ${line}`)
for (const line of problems) console.error(`FAIL  ${line}`)
console.log(`\n${ok.length} passed, ${problems.length} failed`)
process.exit(problems.length === 0 ? 0 : 1)
