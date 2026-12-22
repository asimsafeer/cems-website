import { BRAND, DESCRIPTION_MAX, TITLE_MAX } from './site'

/** Cut at a word boundary, adding an ellipsis, so the result is at most `max` characters. */
export function clamp(text: string, max: number): string {
  const clean = text.replace(/\s+/g, ' ').trim()
  if (clean.length <= max) return clean
  const cut = clean.slice(0, max - 1)
  const space = cut.lastIndexOf(' ')
  return `${(space > max * 0.6 ? cut.slice(0, space) : cut).replace(/[\s,;:.\-–—]+$/, '')}…`
}

/**
 * `Page | CEMS`. The home page keeps its own title; a title that already carries the brand is left
 * alone. The page part is shortened so the whole title stays within `TITLE_MAX`.
 */
export function pageTitle(title: string, opts: { home?: boolean; brand?: string } = {}): string {
  const brand = opts.brand ?? BRAND
  const clean = title.replace(/\s+/g, ' ').trim()
  if (opts.home) return clamp(clean || brand, TITLE_MAX)
  if (!clean) return brand
  if (new RegExp(`\\|\\s*${brand}\\s*$`, 'i').test(clean)) return clamp(clean, TITLE_MAX)
  const suffix = ` | ${brand}`
  return `${clamp(clean, TITLE_MAX - suffix.length)}${suffix}`
}

export const pageDescription = (text: string): string => clamp(text, DESCRIPTION_MAX)
