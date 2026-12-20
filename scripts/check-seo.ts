/**
 * Crawls the public pages of a running site and fails on missing, duplicate or badly sized SEO
 * tags. Pages come from the sitemap when the site publishes one (production), and always from the
 * fixed list of templates, so it also works on a local or preview build (which hide the sitemap).
 *   pnpm build && pnpm start &  pnpm check:seo http://localhost:3000
 */
import { PUBLIC_ROUTES } from '../tests/helpers/routes'

const BASE = (process.argv[2] ?? 'http://localhost:3000').replace(/\/$/, '')
const TITLE_MAX = 70
const DESC_MIN = 50
const DESC_MAX = 160

const attr = (html: string, pattern: RegExp): string | null => {
  const match = html.match(pattern)
  return match ? decodeEntities(match[1] ?? '') : null
}
const decodeEntities = (text: string) =>
  text
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#x27;|&#39;/g, "'")

async function sitemapPaths(): Promise<string[]> {
  try {
    const response = await fetch(`${BASE}/sitemap.xml`)
    if (!response.ok) return []
    const xml = await response.text()
    return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1] ?? '').pathname)
  } catch {
    return []
  }
}

type Page = { path: string; title: string | null; description: string | null }

async function main() {
  const paths = [...new Set<string>([...PUBLIC_ROUTES, ...(await sitemapPaths())])]
  const failures: string[] = []
  const pages: Page[] = []

  for (const path of paths) {
    const response = await fetch(`${BASE}${path}`, { redirect: 'manual' })
    // A fixture-dependent page may not exist in a fresh database; every other page must.
    if (response.status === 404 && /^\/(projects|case-studies)\//.test(path)) {
      console.warn(`skipped ${path}: no such record in this database`)
      continue
    }
    if (response.status !== 200) {
      failures.push(`${path}: HTTP ${response.status}`)
      continue
    }
    const html = await response.text()
    const title = attr(html, /<title>([^<]*)<\/title>/)
    const description = attr(html, /<meta name="description" content="([^"]*)"/)
    const canonical = attr(html, /<link rel="canonical" href="([^"]*)"/)
    const ogTitle = attr(html, /<meta property="og:title" content="([^"]*)"/)
    const ogDescription = attr(html, /<meta property="og:description" content="([^"]*)"/)
    const ogImage = attr(html, /<meta property="og:image" content="([^"]*)"/)
    const twitter = attr(html, /<meta name="twitter:card" content="([^"]*)"/)
    const lang = attr(html, /<html[^>]*\slang="([^"]*)"/)
    const h1s = (html.match(/<h1[\s>]/g) ?? []).length
    pages.push({ path, title, description })

    if (!title) failures.push(`${path}: missing <title>`)
    else {
      if (title.length > TITLE_MAX)
        failures.push(`${path}: title is ${title.length} characters (max ${TITLE_MAX})`)
      if (path !== '/' && !/\| CEMS$/.test(title))
        failures.push(`${path}: title does not end with "| CEMS": ${title}`)
    }
    if (!description) failures.push(`${path}: missing meta description`)
    else if (description.length < DESC_MIN || description.length > DESC_MAX)
      failures.push(
        `${path}: description is ${description.length} characters (${DESC_MIN} to ${DESC_MAX})`,
      )
    if (!canonical) failures.push(`${path}: missing canonical link`)
    else if (!/^https?:\/\//.test(canonical) || new URL(canonical).pathname !== path)
      failures.push(`${path}: canonical is ${canonical}`)
    if (!ogTitle || !ogDescription || !ogImage) failures.push(`${path}: incomplete Open Graph tags`)
    if (twitter !== 'summary_large_image') failures.push(`${path}: missing Twitter card`)
    if (lang !== 'en') failures.push(`${path}: html lang is ${lang}`)
    if (h1s !== 1) failures.push(`${path}: ${h1s} h1 elements (expected 1)`)
  }

  for (const key of ['title', 'description'] as const) {
    const byValue = new Map<string, string[]>()
    for (const page of pages) {
      const value = page[key]
      if (value) byValue.set(value, [...(byValue.get(value) ?? []), page.path])
    }
    for (const [value, list] of byValue)
      if (list.length > 1) failures.push(`duplicate ${key} on ${list.join(', ')}: ${value}`)
  }

  console.log(`Checked ${pages.length} pages at ${BASE}`)
  if (failures.length > 0) {
    console.error(`\n${failures.length} SEO problem(s):\n- ${failures.join('\n- ')}`)
    process.exit(1)
  }
  console.log('SEO tags are complete, unique and within length limits.')
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
