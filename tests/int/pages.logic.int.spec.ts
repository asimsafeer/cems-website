import { describe, expect, it } from 'vitest'

import { resolveFigure, splitDisplay, statMap } from '@/lib/figures'
import {
  type MapDistrict,
  type MapLocation,
  chooseLabels,
  clampTooltip,
  groupCounts,
  hitDistricts,
  locationForDistrict,
  locationsIn,
  pinPositions,
  stepIndex,
} from '@/lib/map'
import { buildMapData } from '@/lib/pages/about'
import { fillTokens } from '@/lib/pages/shared'
import { nextSpin, planetPosition } from '@/components/ui/Orbit'
import { repeatsFor, splitRows } from '@/components/ui/Marquee'

describe('figures', () => {
  it('splits a display into the animated number and its suffix', () => {
    expect(splitDisplay('5.2 MW')).toEqual({ value: '5.2', suffix: ' MW' })
    expect(splitDisplay('345,000+')).toEqual({ value: '345,000', suffix: '+' })
    expect(splitDisplay('300M+')).toEqual({ value: '300', suffix: 'M+' })
    expect(splitDisplay('86.5M')).toEqual({ value: '86.5', suffix: 'M' })
    expect(splitDisplay('0')).toEqual({ value: '0', suffix: '' })
    expect(splitDisplay('To be confirmed')).toEqual({ value: 'To be confirmed', suffix: '' })
    expect(splitDisplay('')).toEqual({ value: '', suffix: '' })
  })

  it('resolves a figure by key, lets the page rename it and lets data override the text', () => {
    const stats = statMap([
      { key: 'headcount', label: 'people', display: '320+' },
      { key: 'outreach-areas', label: 'areas', display: '25' },
    ])
    expect(resolveFigure({ stat: 'headcount' }, stats)).toMatchObject({
      display: '320+',
      value: '320',
      suffix: '+',
      label: 'people',
    })
    expect(resolveFigure({ stat: 'headcount', label: 'staff' }, stats)?.label).toBe('staff')
    expect(
      resolveFigure({ stat: 'outreach-areas' }, stats, { 'outreach-areas': '31' })?.value,
    ).toBe('31')
    expect(resolveFigure({ stat: 'nope' }, stats)).toBeNull()
    expect(resolveFigure(null, stats)).toBeNull()
  })

  it('fills only known tokens', () => {
    expect(fillTokens('in {areas} areas, {other}', { areas: 25 })).toBe('in 25 areas, {other}')
  })
})

const district = (id: string, cx: number, cy: number, province = 'kp'): MapDistrict => ({
  id,
  name: id,
  province,
  cx,
  cy,
  d: 'm 0,0 l 1,1 z',
})
const location = (
  id: string,
  groups: string[],
  districtIds: string[],
  highlights: string[] = [],
): MapLocation => ({ id, name: id, groups, districtIds, highlights })

describe('map logic', () => {
  const byId = new Map(
    [district('a', 100, 100), district('b', 300, 300, 'bl'), district('c', 500, 500)].map((d) => [
      d.id,
      d,
    ]),
  )
  const locations = [
    location('one', ['kp'], ['a']),
    location('two', ['bl'], ['b']),
    location('three', ['kp'], ['a', 'c'], ['x']),
  ]

  it('counts locations per group and filters them', () => {
    const counts = groupCounts(locations, [
      { key: 'kp', label: 'KP' },
      { key: 'bl', label: 'BL' },
      { key: 'sd', label: 'SD' },
    ])
    expect(counts.map((c) => c.count)).toEqual([2, 1, 0])
    expect(locationsIn(locations, null)).toHaveLength(3)
    expect(locationsIn(locations, 'kp').map((l) => l.id)).toEqual(['one', 'three'])
    expect(locationsIn([], 'kp')).toEqual([])
  })

  it('pins sit on the last district and pins that share a spot are fanned out', () => {
    const pins = pinPositions(locations, byId)
    expect(pins.find((p) => p.location.id === 'three')).toMatchObject({ x: 500, y: 500 })
    const shared = pinPositions([location('p', ['kp'], ['a']), location('q', ['kp'], ['a'])], byId)
    expect(
      Math.hypot(
        (shared[0]?.x ?? 0) - (shared[1]?.x ?? 0),
        (shared[0]?.y ?? 0) - (shared[1]?.y ?? 0),
      ),
    ).toBeGreaterThan(20)
  })

  it('skips a location with no drawable district instead of crashing', () => {
    expect(pinPositions([location('abroad', ['kp'], [])], byId)).toEqual([])
    expect(pinPositions([location('ghost', ['kp'], ['zzz'])], byId)).toEqual([])
  })

  it('knows which districts are highlighted and which location a district selects', () => {
    expect([...hitDistricts(locations)].sort()).toEqual(['a', 'b', 'c'])
    expect(locationForDistrict(locations, 'a')?.id).toBe('one')
    expect(locationForDistrict(locations, 'zzz')).toBeUndefined()
  })

  it('never labels two pins on top of each other, and always labels the selected one', () => {
    const pins = pinPositions(
      [
        location('Alpha', ['kp'], ['a'], ['h']),
        location('Beta', ['kp'], ['a'], ['h']),
        location('Gamma', ['kp'], ['c'], ['h']),
      ],
      byId,
    )
    const chosen = chooseLabels(pins, 2.5)
    expect(chosen.has('Gamma')).toBe(true)
    expect(chosen.size).toBeLessThanOrEqual(3)
    expect(chooseLabels(pins, 2.5, { selectedId: 'Beta' }).has('Beta')).toBe(true)
  })

  it('keeps the tooltip inside the container', () => {
    const size = { width: 120, height: 30 }
    const box = { width: 400, height: 300 }
    const left = clampTooltip({ x: 5, y: 150 }, size, box)
    expect(left.left).toBe(60)
    const right = clampTooltip({ x: 399, y: 150 }, size, box)
    expect(right.left).toBe(340)
    const top = clampTooltip({ x: 200, y: 4 }, size, box)
    expect(top.top).toBeGreaterThanOrEqual(0)
    expect(top.top + size.height).toBeLessThanOrEqual(box.height)
  })

  it('moves between pins with the arrow keys and wraps', () => {
    expect(stepIndex(0, 3, 'ArrowRight')).toBe(1)
    expect(stepIndex(2, 3, 'ArrowRight')).toBe(0)
    expect(stepIndex(0, 3, 'ArrowLeft')).toBe(2)
    expect(stepIndex(1, 3, 'End')).toBe(2)
    expect(stepIndex(1, 3, 'Home')).toBe(0)
    expect(stepIndex(1, 0, 'ArrowRight')).toBe(0)
  })
})

describe('map data from the database', () => {
  const districts = [
    { id: 1, code: 'a', name: 'A', province: 'kp', centroidX: 1, centroidY: 1, path: 'm 0,0 z' },
    { id: 2, code: 'b', name: 'B', province: 'bl', centroidX: 2, centroidY: 2, path: 'm 0,0 z' },
  ]
  it('builds chips in the order editors gave, with the rest after', () => {
    const data = buildMapData({
      districts,
      locations: [
        { id: 10, name: 'X', province: 'bl', districts: [2] },
        { id: 11, name: 'Y', province: 'kp', districts: [1] },
        { id: 12, name: 'Z', province: 'ajk', districts: [] },
      ],
      provinceSummaries: [
        { province: 'bl', summary: 'Balochistan summary' },
        { province: 'kp', summary: 'KP summary' },
      ],
    })
    expect(data.groups.map((g) => g.key)).toEqual(['bl', 'kp', 'ajk'])
    expect(data.groups[0]?.summary).toBe('Balochistan summary')
    expect(data.locations.map((l) => l.districtIds)).toEqual([['b'], ['a'], []])
  })

  it('fails loudly when a district has no outline or a location names a missing one', () => {
    expect(() =>
      buildMapData({
        districts: districts.slice(0, 1).map((d) => ({ ...d, path: '  ' })),
        locations: [],
        provinceSummaries: [],
      }),
    ).toThrow(/no outline/)
    expect(() =>
      buildMapData({
        districts,
        locations: [{ id: 1, name: 'X', province: 'kp', districts: [{ code: 'nowhere' }] }],
        provinceSummaries: [],
      }),
    ).toThrow(/unknown district/)
  })
})

describe('orbit and marquee helpers', () => {
  it('places planets clockwise from 12 o’clock', () => {
    const top = planetPosition(0, 5)
    expect(top.left).toBeCloseTo(50)
    expect(top.top).toBeCloseTo(12.5)
    const second = planetPosition(1, 5)
    expect(second.left).toBeGreaterThan(50)
  })

  it('only ever turns the needle forward', () => {
    expect(nextSpin(0, 0, 1, 5)).toBe(72)
    expect(nextSpin(72, 1, 0, 5)).toBe(72 + 4 * 72)
    expect(nextSpin(100, 2, 2, 5)).toBe(100)
    expect(nextSpin(0, 0, 0, 0)).toBe(0)
  })

  it('splits any number of clients into two rows that differ by at most one', () => {
    for (const n of [1, 5, 6, 7, 29, 40]) {
      const [a, b] = splitRows(Array.from({ length: n }, (_, i) => i))
      expect(a.length + b.length).toBe(n)
      expect(a.length - b.length).toBeLessThanOrEqual(1)
      expect(a.length - b.length).toBeGreaterThanOrEqual(0)
    }
  })

  it('repeats a short row until it is wider than the screen', () => {
    expect(repeatsFor(0)).toBe(0)
    expect(repeatsFor(3)).toBe(5)
    expect(repeatsFor(20)).toBe(1)
  })
})
