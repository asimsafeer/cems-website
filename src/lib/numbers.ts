/** Number helpers that never return NaN or Infinity. */

/** value / max as a percentage 0..100. Returns 0 when max is 0, negative, or either input is not finite. */
export function percentOf(value: number, max: number): number {
  if (!Number.isFinite(value) || !Number.isFinite(max) || max <= 0) return 0
  return Math.min(100, Math.max(0, (value / max) * 100))
}

/** Share of `part` in `total` as a whole-number percentage. 0 when total is 0. */
export function sharePercent(part: number, total: number): number {
  return Math.round(percentOf(part, total))
}

export type ParsedCounter = {
  /** Text before the digits, e.g. "$". */
  prefix: string
  /** Numeric value, or null when the input has no number in it. */
  value: number | null
  /** Digits after the decimal point in the source, so 5.2 stays 5.2 and 300 stays 300. */
  decimals: number
  /** True when the source used thousand separators, e.g. 345,000. */
  grouped: boolean
  /** Text after the digits, e.g. "+" or "M+". */
  suffix: string
  /** The original string, always safe to render as the final text. */
  text: string
}

/**
 * Split "345,000+", "86.5M", "5.2", "0" or "TBC" into parts for the Counter.
 * Anything that is not a number returns value=null and the Counter renders `text` untouched.
 */
export function parseCounter(input: string | number | null | undefined): ParsedCounter {
  const text = input === null || input === undefined ? '' : String(input).trim()
  const match = /^([^\d-]*?)(-?\d{1,3}(?:,\d{3})+(?:\.\d+)?|-?\d+(?:\.\d+)?)(.*)$/.exec(text)
  if (!match) return { prefix: '', value: null, decimals: 0, grouped: false, suffix: '', text }

  const [, prefix = '', digits = '', suffix = ''] = match
  const grouped = digits.includes(',')
  const value = Number(digits.replaceAll(',', ''))
  if (!Number.isFinite(value))
    return { prefix: '', value: null, decimals: 0, grouped: false, suffix: '', text }
  const decimals = digits.includes('.') ? (digits.split('.')[1]?.length ?? 0) : 0
  return { prefix, value, decimals, grouped, suffix, text }
}

/** Render `value` in the same style (decimals, grouping) as the parsed source. */
export function formatCounter(parsed: ParsedCounter, current: number): string {
  if (parsed.value === null) return parsed.text
  const body = current.toLocaleString('en-US', {
    minimumFractionDigits: parsed.decimals,
    maximumFractionDigits: parsed.decimals,
    useGrouping: parsed.grouped,
  })
  return `${parsed.prefix}${body}${parsed.suffix}`
}
