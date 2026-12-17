/* eslint-disable @typescript-eslint/no-non-null-assertion -- tests assert on values they just built */
import { describe, expect, it } from 'vitest'

import { barGeometry, ganttScale, percentAt, tickPositions, todayMarker } from '@/lib/gantt'

const rows = [
  { start: '2020-11-01T00:00:00.000Z', end: '2031-11-01T00:00:00.000Z' },
  { start: '2026-05-01T00:00:00.000Z', end: '2031-05-01T00:00:00.000Z' },
  { start: '2026-06-01T00:00:00.000Z', end: '2031-06-01T00:00:00.000Z' },
]

describe('ganttScale', () => {
  it('covers whole years from the first start to the year after the last end', () => {
    const scale = ganttScale(rows)!
    expect(scale.firstYear).toBe(2020)
    expect(scale.lastYear).toBe(2032)
    expect(new Date(scale.min).toISOString()).toBe('2020-01-01T00:00:00.000Z')
    expect(new Date(scale.max).toISOString()).toBe('2032-01-01T00:00:00.000Z')
  })
  it('is null without valid dates', () => {
    expect(ganttScale([])).toBeNull()
    expect(ganttScale([{ start: 'nope', end: 'nada' }])).toBeNull()
  })
  it('never gives an empty axis, even for one day', () => {
    const scale = ganttScale([{ start: '2024-03-01', end: '2024-03-01' }])!
    expect(scale.max).toBeGreaterThan(scale.min)
  })
})

describe('ticks sit at the true position of each year', () => {
  it('2020 is at 0% and 2032 at 100%, 2026 is exactly half', () => {
    const scale = ganttScale(rows)!
    const ticks = tickPositions(scale, 20)
    expect(ticks[0]).toEqual({ year: 2020, left: 0 })
    expect(ticks.at(-1)).toEqual({ year: 2032, left: 100 })
    expect(ticks.find((t) => t.year === 2026)!.left).toBeCloseTo(50, 0)
    // Spacing follows the calendar (leap years make years very slightly uneven), never an even split by index.
    const left2023 = ticks.find((t) => t.year === 2023)!.left
    expect(left2023).toBeCloseTo((3 / 12) * 100, 0)
  })
  it('thins a long range instead of crowding it', () => {
    const scale = ganttScale([{ start: '2000-01-01', end: '2040-06-01' }])!
    expect(tickPositions(scale, 8).length).toBeLessThanOrEqual(8)
  })
})

describe('bars', () => {
  it('start and width follow the dates', () => {
    const scale = ganttScale(rows)!
    const bar = barGeometry(rows[0]!, scale)
    expect(bar.left).toBeCloseTo(((10 / 12) * 100) / 12, 0)
    expect(bar.width).toBeGreaterThan(0)
    expect(bar.left + bar.width).toBeLessThanOrEqual(100)
  })
  it('a reversed row has zero width, not a negative one', () => {
    const scale = ganttScale(rows)!
    expect(barGeometry({ start: '2026-01-01', end: '2025-01-01' }, scale).width).toBe(0)
  })
  it('clamps and never returns NaN', () => {
    const scale = ganttScale(rows)!
    expect(percentAt('2010-01-01', scale)).toBe(0)
    expect(percentAt('2050-01-01', scale)).toBe(100)
    expect(percentAt('garbage', scale)).toBe(0)
  })
})

describe('today marker follows the clock', () => {
  const scale = ganttScale(rows)!
  it('2025: left of the first bar but on the axis', () => {
    const marker = todayMarker(new Date('2025-07-01T00:00:00Z'), scale)!
    expect(marker).toBeGreaterThan(0)
    expect(marker).toBeLessThan(percentAt('2026-05-01', scale))
  })
  it('December 2026', () => {
    const marker = todayMarker(new Date('2026-12-15T00:00:00Z'), scale)!
    expect(marker).toBeCloseTo((6.96 / 12) * 100, 0)
  })
  it('2032 and later: off the axis, so no marker', () => {
    expect(todayMarker(new Date('2032-03-01T00:00:00Z'), scale)).toBeNull()
  })
  it('2019: before the axis, so no marker', () => {
    expect(todayMarker(new Date('2019-12-31T00:00:00Z'), scale)).toBeNull()
  })
})
