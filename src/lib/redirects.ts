/**
 * Redirects served from the CMS `redirects` collection (editors add them in the admin), on top of
 * the ten fixed old `.html` addresses served by next.config.ts. Pure logic: normalising addresses,
 * following chains to the final target (so every redirect is a single hop) and finding loops.
 */

export type RedirectRow = { from: string; to: string }

const MAX_HOPS = 10

/** `/About/?x=1` -> `/About` (query and trailing slash dropped; case kept: paths are case sensitive). */
export function normalisePath(input: string): string {
  const withoutQuery = (input.split('#')[0] ?? '').split('?')[0] ?? ''
  const path = withoutQuery.startsWith('/') ? withoutQuery : `/${withoutQuery}`
  return path.length > 1 ? path.replace(/\/+$/, '') : path
}

const isExternal = (target: string) => /^https?:\/\//i.test(target)

/** Index rows by normalised source. The first row for an address wins. */
export function indexRedirects(rows: RedirectRow[]): Map<string, string> {
  const map = new Map<string, string>()
  for (const row of rows) {
    if (!row.from || !row.to) continue
    const from = normalisePath(row.from)
    if (!map.has(from)) map.set(from, isExternal(row.to) ? row.to : row.to)
  }
  return map
}

/**
 * Where `path` should go, or null when no redirect applies or the chain loops. A chain
 * (a -> b -> c) resolves to its end (a -> c) so visitors and crawlers see one hop.
 */
export function resolveRedirect(path: string, map: Map<string, string>): string | null {
  const start = normalisePath(path)
  let current = start
  const seen = new Set<string>([start])
  let target: string | null = null
  for (let hop = 0; hop < MAX_HOPS; hop++) {
    const next = map.get(current)
    if (next === undefined) return target
    target = next
    if (isExternal(next)) return target
    const normalised = normalisePath(next)
    if (seen.has(normalised)) return null
    seen.add(normalised)
    current = normalised
  }
  return null
}

/** Sources that sit on a loop (including a redirect to itself). Empty when the set is sound. */
export function findLoops(rows: RedirectRow[]): string[] {
  const map = indexRedirects(rows)
  const loops: string[] = []
  for (const from of map.keys()) {
    const target = map.get(from) ?? ''
    if (isExternal(target)) continue
    if (normalisePath(target) === from || resolveRedirect(from, map) === null) loops.push(from)
  }
  return loops
}
