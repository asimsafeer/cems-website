export type NearbyCandidate = { path: string; label: string }

const words = (text: string): string[] =>
  text
    .toLowerCase()
    .replace(/\.(html?|php)$/, '')
    .split(/[^a-z0-9]+/)
    .filter(Boolean)

const bigrams = (text: string): string[] => {
  const flat = words(text).join(' ')
  const out: string[] = []
  for (let i = 0; i < flat.length - 1; i++) out.push(flat.slice(i, i + 2))
  return out
}

/** Dice coefficient on character pairs, 0 to 1. */
export function similarity(a: string, b: string): number {
  const x = bigrams(a)
  const y = bigrams(b)
  if (x.length === 0 || y.length === 0) return 0
  const pool = new Map<string, number>()
  for (const pair of y) pool.set(pair, (pool.get(pair) ?? 0) + 1)
  let hits = 0
  for (const pair of x) {
    const left = pool.get(pair) ?? 0
    if (left > 0) {
      hits += 1
      pool.set(pair, left - 1)
    }
  }
  return (2 * hits) / (x.length + y.length)
}

/**
 * Pages whose address or title resembles the one that was not found, best first. The comparison
 * uses the last part of the address (`/projects/solar-farm` -> `solar farm`), since that is the part
 * people mistype.
 */
export function nearbyPages(
  requested: string,
  candidates: NearbyCandidate[],
  limit = 4,
  threshold = 0.3,
): NearbyCandidate[] {
  const segments = (requested.split('?')[0] ?? '').split('/').filter(Boolean)
  const tail = segments[segments.length - 1] ?? ''
  if (!tail) return []
  return candidates
    .map((candidate) => {
      const candidateTail = candidate.path.split('/').filter(Boolean).pop() ?? ''
      const score = Math.max(
        similarity(tail, candidateTail),
        similarity(tail, candidate.label),
        words(candidate.label).includes(tail.toLowerCase()) ? 0.8 : 0,
      )
      return { candidate, score }
    })
    .filter(({ score, candidate }) => score >= threshold && candidate.path !== `/${tail}`)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(({ candidate }) => candidate)
}

/** `solar-farm-peshawar` -> `Solar farm peshawar`, for a link label when the page has no title to hand. */
export const labelFromSlug = (slug: string): string => {
  const text = slug.replace(/[-_]+/g, ' ').trim()
  return text ? text.charAt(0).toUpperCase() + text.slice(1) : slug
}
