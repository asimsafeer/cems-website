/**
 * Fails if a public page that should be static or cached became dynamic (`ƒ`) by accident. Reads
 * the build's own manifests, so run it after `pnpm build`. Routes that are dynamic on purpose are
 * listed here with the reason.
 */
import { readFileSync } from 'node:fs'
import path from 'node:path'

const DYNAMIC_ON_PURPOSE: Record<string, string> = {
  '/careers': 'the form carries a signed token that expires, so the page is rendered per request',
  '/contact':
    'reads the query string (prefill from the estimator and package links) and issues a one-time form token',
  '/search': 'template search page, noindex, reads the query string',
  '/sitemap.xml': 'built from the database, cached by tag',
  '/redirects-map': 'internal list read by the proxy',
  '/documents/[id]/download': 'checks the document before streaming it',
  '/exports/enquiries': 'admin CSV export',
  '/next/preview': 'preview entry',
  '/next/exit-preview': 'preview exit',
  '/next/seed': 'admin seed action',
  '/_components': 'component lab, off in production',
  '/_error-test': 'throws on purpose for the error-page test, off in production',
  '/admin/[[...segments]]': 'Payload admin',
  '/api/[...slug]': 'Payload REST API',
  '/api/graphql': 'Payload GraphQL API',
  '/api/graphql-playground': 'Payload GraphQL playground (off in production)',
}

const dist = path.resolve(process.cwd(), process.env.NEXT_DIST_DIR || '.next')
const appPaths = JSON.parse(
  readFileSync(path.join(dist, 'server', 'app-paths-manifest.json'), 'utf8'),
) as Record<string, string>
const prerender = JSON.parse(readFileSync(path.join(dist, 'prerender-manifest.json'), 'utf8')) as {
  routes: Record<string, unknown>
  dynamicRoutes: Record<string, unknown>
}

const pageRoutes = Object.keys(appPaths)
  .filter((key) => key.endsWith('/page') && !key.startsWith('/(payload)'))
  .map((key) => key.replace(/\/page$/, '').replace(/\/\([^)]+\)/g, '') || '/')

const prerendered = new Set([
  ...Object.keys(prerender.routes),
  ...Object.keys(prerender.dynamicRoutes),
])
const isStatic = (route: string) =>
  prerendered.has(route) ||
  [...prerendered].some((p) => p === route.replace(/\[[^\]]+\]/g, '[param]'))

const unexpected = pageRoutes.filter((route) => {
  if (route in DYNAMIC_ON_PURPOSE) return false
  if (isStatic(route)) return false
  // Dynamic segments are prerendered under their pattern (dynamicRoutes) or per path (routes).
  const pattern = new RegExp(
    `^${route.replace(/\[\[?\.\.\.[^\]]+\]\]?/g, '.*').replace(/\[[^\]]+\]/g, '[^/]+')}$`,
  )
  return ![...prerendered].some((p) => pattern.test(p))
})

console.log(
  `${pageRoutes.length} page routes, ${Object.keys(DYNAMIC_ON_PURPOSE).length} dynamic on purpose.`,
)
if (unexpected.length > 0) {
  console.error(`Unexpectedly dynamic routes:\n- ${unexpected.join('\n- ')}`)
  process.exit(1)
}
console.log('No public route is accidentally dynamic.')
