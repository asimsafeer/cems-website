/**
 * Security header check for a live address (plan Phase 9 and 10): the same rules securityheaders.com
 * grades, run from the command line so it can be repeated after every deploy.
 *   pnpm check:headers https://www.cemsglobal.org
 */
const BASE = (process.argv[2] ?? 'http://localhost:3000').replace(/\/$/, '')
const PATHS = ['/', '/contact', '/admin/login', '/no-such-page/at-all']

type Rule = [string, (value: string | null) => boolean]
const rules: Rule[] = [
  [
    'content-security-policy',
    (v) =>
      !!v && /object-src 'none'/.test(v) && /frame-ancestors/.test(v) && !/unsafe-eval/.test(v),
  ],
  [
    'strict-transport-security',
    (v) => !!v && /max-age=(\d+)/.test(v) && Number(/max-age=(\d+)/.exec(v)?.[1]) >= 31536000,
  ],
  ['x-content-type-options', (v) => v === 'nosniff'],
  ['referrer-policy', (v) => v === 'strict-origin-when-cross-origin'],
  ['permissions-policy', (v) => !!v && /camera=\(\)/.test(v) && /geolocation=\(\)/.test(v)],
  ['cross-origin-opener-policy', (v) => v === 'same-origin'],
]

async function main() {
  let failed = 0
  for (const path of PATHS) {
    const response = await fetch(`${BASE}${path}`, { redirect: 'manual' })
    for (const [name, pass] of rules) {
      const value = response.headers.get(name)
      if (!pass(value)) {
        failed += 1
        console.error(`FAIL ${path}: ${name}: ${value ?? '(missing)'}`)
      }
    }
    const powered = response.headers.get('x-powered-by')
    if (powered && /next/i.test(powered)) console.warn(`note ${path}: x-powered-by: ${powered}`)
  }
  console.log(
    failed === 0
      ? `All security headers present on ${PATHS.length} routes of ${BASE}`
      : `${failed} header problem(s)`,
  )
  process.exit(failed === 0 ? 0 : 1)
}
main()
