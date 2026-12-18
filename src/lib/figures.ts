import { parseCounter } from './numbers'

/** One figure ready to render: the value part is what the Counter animates, the suffix stays beside it. */
export type FigureView = {
  key: string
  /** The figure exactly as an editor typed it, for example "5.2 MW" or "345,000+". */
  display: string
  /** The part a Counter can animate ("5.2", "345,000"), or the whole text when there is no number. */
  value: string
  /** What follows the number ("MW", "M+", "+"), shown in the accent colour. */
  suffix: string
  label: string
}

type StatItem = { key: string; label: string; display: string }
type Ref = { stat?: string | null; label?: string | null } | null | undefined

/**
 * Split "5.2 MW" into "5.2" and " MW". Text without a number ("TBC") stays whole, so nothing
 * is ever NaN and nothing is lost.
 */
export function splitDisplay(display: string): { value: string; suffix: string } {
  const parsed = parseCounter(display)
  if (parsed.value === null) return { value: parsed.text, suffix: '' }
  const body = parsed.text.slice(parsed.prefix.length, parsed.text.length - parsed.suffix.length)
  return { value: `${parsed.prefix}${body}`, suffix: parsed.suffix.trimEnd() }
}

/**
 * Turn a reference to a figure (by key) into something renderable.
 * `computed` overrides the stored text for figures that must follow the data, such as the number of
 * outreach areas. A reference to a figure that does not exist is skipped rather than shown wrong.
 */
export function resolveFigure(
  ref: Ref,
  stats: ReadonlyMap<string, StatItem>,
  computed: Readonly<Record<string, string>> = {},
): FigureView | null {
  const key = ref?.stat
  if (!key) return null
  const item = stats.get(key)
  if (!item) return null
  const display = computed[key] ?? item.display
  const { value, suffix } = splitDisplay(display)
  return { key, display, value, suffix, label: ref?.label?.trim() || item.label }
}

export function statMap(items: readonly StatItem[] | null | undefined): Map<string, StatItem> {
  return new Map((items ?? []).map((item) => [item.key, item]))
}
