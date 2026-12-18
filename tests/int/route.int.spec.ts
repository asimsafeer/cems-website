/* eslint-disable @typescript-eslint/no-non-null-assertion -- tests assert on values they just built */
import { describe, expect, it } from 'vitest'

import { routeLayout, stepStation, visualIndex } from '@/lib/route'

const names = (n: number, long = false) =>
  Array.from({ length: n }, (_, k) => ({
    name:
      long && (k === 0 || k === n - 1) ? 'Khyber Teaching Hospital Extension' : `Station ${k + 1}`,
    endStation: k === 0 || k === n - 1,
    depot: k === 0 ? 'Hayatabad depot' : k === n - 1 ? 'Chamkani depot' : null,
  }))

describe('horizontal layout', () => {
  it('spaces 33 stations as x = 40 + k * 1120 / 32', () => {
    const layout = routeLayout(names(33), 'horizontal')
    expect(layout.stations).toHaveLength(33)
    layout.stations.forEach((s, k) => expect(s.x).toBeCloseTo(40 + (k * 1120) / 32, 6))
    expect(layout.stations[0]!.x).toBe(40)
    expect(layout.stations[32]!.x).toBe(1160)
  })
  it('keeps every rotated label inside the drawing, even long ones at both ends', () => {
    const layout = routeLayout(names(33, true), 'horizontal')
    const { viewBox } = layout
    for (const station of layout.stations) {
      const length = (station.index === 0 || station.index === 32 ? 33 : 10) * 7.4
      const right = station.label.x + length * Math.cos((50 * Math.PI) / 180)
      const top = station.label.y - length * Math.sin((50 * Math.PI) / 180)
      expect(right).toBeLessThanOrEqual(viewBox.x + viewBox.width)
      expect(top).toBeGreaterThanOrEqual(viewBox.y)
    }
  })
  it('keeps a depot name that is centred under an end station inside the drawing', () => {
    const layout = routeLayout(names(33, true), 'horizontal')
    const first = layout.stations[0]!
    const half = ('Hayatabad depot'.length * 7.4) / 2
    expect(layout.viewBox.x).toBeLessThanOrEqual(first.x - half)
    const last = layout.stations[32]!
    expect(layout.viewBox.x + layout.viewBox.width).toBeGreaterThanOrEqual(last.x + half)
  })
  it('marks end and depot stations as key stations', () => {
    const layout = routeLayout(names(5), 'horizontal')
    expect(layout.stations.map((s) => s.key)).toEqual([true, false, false, false, true])
  })
  it('works with 0 and 1 stations', () => {
    expect(routeLayout([], 'horizontal').stations).toEqual([])
    expect(routeLayout([{ name: 'Only' }], 'horizontal').stations[0]!.x).toBe(40)
  })
})

describe('vertical layout', () => {
  it('puts east at the top', () => {
    const layout = routeLayout(names(33), 'vertical')
    const west = layout.stations[0]!
    const east = layout.stations[32]!
    expect(east.y).toBeLessThan(west.y)
    expect(east.y).toBe(40)
  })
  it('widens the drawing so a long name next to a depot never overlaps or clips', () => {
    const layout = routeLayout(
      [{ name: 'A very long station name indeed', depot: 'Dabgari Gardens depot' }],
      'vertical',
    )
    expect(layout.viewBox.width).toBeGreaterThan(340)
    const station = layout.stations[0]!
    const nameEnd = station.label.x + 'A very long station name indeed'.length * 7.4
    const depotStart = station.depot!.x - 'Dabgari Gardens depot'.length * 7.4
    expect(nameEnd).toBeLessThan(depotStart)
  })
})

describe('stepStation keys', () => {
  it('moves along the line in reading order and stops at the ends', () => {
    expect(stepStation(0, 5, 'ArrowRight', 'horizontal')).toBe(1)
    expect(stepStation(4, 5, 'ArrowRight', 'horizontal')).toBe(4)
    expect(stepStation(0, 5, 'ArrowLeft', 'horizontal')).toBe(0)
    expect(stepStation(2, 5, 'Home', 'horizontal')).toBe(0)
    expect(stepStation(2, 5, 'End', 'horizontal')).toBe(4)
  })
  it('vertical: Down goes toward the west because east is at the top', () => {
    expect(stepStation(4, 5, 'ArrowDown', 'vertical')).toBe(3)
    expect(stepStation(0, 5, 'ArrowDown', 'vertical')).toBe(0)
    expect(stepStation(2, 5, 'ArrowUp', 'vertical')).toBe(3)
    expect(stepStation(2, 5, 'Home', 'vertical')).toBe(4)
    expect(stepStation(2, 5, 'End', 'vertical')).toBe(0)
  })
  it('every station is reachable with the arrow key from the first', () => {
    for (const mode of ['horizontal', 'vertical'] as const) {
      let at = stepStation(0, 33, 'Home', mode)
      const seen = new Set([at])
      for (let i = 0; i < 40; i += 1) {
        at = stepStation(at, 33, mode === 'horizontal' ? 'ArrowRight' : 'ArrowDown', mode)
        seen.add(at)
      }
      expect(seen.size).toBe(33)
    }
  })
  it('visualIndex mirrors in vertical', () => {
    expect(visualIndex(0, 33, 'vertical')).toBe(32)
    expect(visualIndex(0, 33, 'horizontal')).toBe(0)
  })
})
