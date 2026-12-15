import { describe, expect, it } from 'vitest'

import { formatCounter, parseCounter, percentOf, sharePercent } from '@/lib/numbers'

describe('percentOf', () => {
  it('returns 0, never NaN or Infinity, when the maximum is 0', () => {
    expect(percentOf(5, 0)).toBe(0)
    expect(percentOf(0, 0)).toBe(0)
    expect(percentOf(5, -3)).toBe(0)
  })
  it('handles non-finite input', () => {
    expect(percentOf(Number.NaN, 10)).toBe(0)
    expect(percentOf(5, Number.POSITIVE_INFINITY)).toBe(0)
    expect(percentOf(Number.POSITIVE_INFINITY, 10)).toBe(0)
  })
  it('scales and clamps to 0..100', () => {
    expect(percentOf(25, 100)).toBe(25)
    expect(percentOf(150, 100)).toBe(100)
    expect(percentOf(-5, 100)).toBe(0)
  })
  it('sharePercent rounds and is 0 for an empty total', () => {
    expect(sharePercent(1, 3)).toBe(33)
    expect(sharePercent(1, 0)).toBe(0)
  })
})

describe('parseCounter', () => {
  it.each([
    ['5.2', 5.2, 1, false, ''],
    ['300', 300, 0, false, ''],
    ['345,000', 345000, 0, true, ''],
    ['345,000+', 345000, 0, true, '+'],
    ['86.5', 86.5, 1, false, ''],
    ['86.5M', 86.5, 1, false, 'M'],
    ['0', 0, 0, false, ''],
    ['300M+', 300, 0, false, 'M+'],
  ])('parses %s', (input, value, decimals, grouped, suffix) => {
    const parsed = parseCounter(input)
    expect(parsed.value).toBe(value)
    expect(parsed.decimals).toBe(decimals)
    expect(parsed.grouped).toBe(grouped)
    expect(parsed.suffix).toBe(suffix)
    expect(parsed.text).toBe(input)
  })

  it('accepts numbers', () => {
    expect(parseCounter(42).value).toBe(42)
    expect(parseCounter(0).value).toBe(0)
  })

  it.each(['Not a number', '', '   ', 'TBC', '—'])(
    'returns value null for %j and keeps the text',
    (input) => {
      const parsed = parseCounter(input)
      expect(parsed.value).toBeNull()
      expect(formatCounter(parsed, 50)).toBe(input.trim())
    },
  )

  it.each([null, undefined])('treats %s as empty text, not NaN', (input) => {
    const parsed = parseCounter(input)
    expect(parsed.value).toBeNull()
    expect(parsed.text).toBe('')
  })

  it('formats intermediate values in the same style as the source', () => {
    expect(formatCounter(parseCounter('345,000+'), 172500)).toBe('172,500+')
    expect(formatCounter(parseCounter('86.5M'), 43.25)).toBe('43.3M')
    expect(formatCounter(parseCounter('300'), 150)).toBe('150')
    expect(formatCounter(parseCounter('5.2'), 0)).toBe('0.0')
  })

  it('never produces NaN text for any input', () => {
    for (const input of ['5.2', '300', '345,000', '86.5', '0', 'x', '', '1e5', '-', '١٢٣']) {
      const parsed = parseCounter(input)
      expect(formatCounter(parsed, parsed.value ?? 0)).not.toContain('NaN')
    }
  })
})
