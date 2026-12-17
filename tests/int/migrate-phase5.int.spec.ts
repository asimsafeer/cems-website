/* eslint-disable @typescript-eslint/no-non-null-assertion -- tests assert on values they just built */
import { describe, expect, it } from 'vitest'

import { raw } from '../../scripts/lib/migrate/data'
import {
  bindBrtStat,
  extraMapStats,
  fixOmLead,
  galleryPoints,
  ganttRows,
  mapHeadingTokens,
  mediaTotals,
} from '../../scripts/lib/migrate/phase5'

describe('BRT figures are bound to the Stats global (O&M only)', () => {
  it.each([
    [{ value: '300', suffix: 'M+', label: 'BRT journeys by the end of 2024' }, 'brt-journeys'],
    [{ value: '86.5', suffix: 'M', label: 'journeys in 2024' }, 'brt-journeys-2024'],
    // The prototype's hero said "345 K+ commuters"; the approved wording is 345,000+.
    [{ value: '345', suffix: 'K+', label: 'commuters a day' }, 'brt-commuters'],
    [{ value: '345,000', suffix: '+', label: 'commuters a day' }, 'brt-commuters'],
    [{ value: '250', label: 'CEMS staff on the BRT' }, 'brt-staff'],
  ])('%j', (row, stat) => {
    expect(bindBrtStat('om', row)).toEqual({ stat, label: row.label })
  })
  it('leaves other numbers alone, and every other business', () => {
    const contracts = { value: '3', suffix: '/3', label: 'BRT maintenance contracts held' }
    expect(bindBrtStat('om', contracts)).toEqual(contracts)
    const energy = { value: '300', suffix: 'M+', label: 'anything' }
    expect(bindBrtStat('energy', energy)).toEqual(energy)
    expect(bindBrtStat('om', { value: '250', label: 'sheds' })).toEqual({
      value: '250',
      label: 'sheds',
    })
  })
})

describe('the O&M lead says the 300M+ is through the end of 2024', () => {
  it('adds the date once', () => {
    const lead = 'Since 2020, our work has helped the BRT carry more than 300M+ journeys.'
    const fixed = fixOmLead('om', lead)!
    expect(fixed).toContain('by the end of 2024')
    expect(fixOmLead('om', fixed)).toBe(fixed)
  })
  it('does not touch other businesses', () => {
    expect(fixOmLead('energy', 'more than 300M+ journeys.')).toBe('more than 300M+ journeys.')
  })
})

describe('totals under the photos', () => {
  it('Energy: two computed totals and the year', () => {
    expect(mediaTotals('energy', {}).map((t) => t.source)).toEqual(['sumKw', 'siteCount', 'typed'])
  })
  it('MEP: three typed totals', () => {
    expect(mediaTotals('mep', {}).map((t) => t.value)).toEqual(['17', '8', '13'])
  })
  it('O&M: from the prototype data, BRT figures bound to Stats, no BRT number typed', () => {
    const totals = mediaTotals('om', raw('om', 'D'))
    expect(totals).toHaveLength(3)
    expect(totals[0]).toMatchObject({ stat: 'brt-journeys', label: 'journeys by the end of 2024' })
    expect(totals[1]).toMatchObject({ value: '3', suffix: ' of 3' })
    expect(totals[2]).toMatchObject({ stat: 'brt-staff' })
  })
  it('Energy map gets the refugee-village figure, the others none', () => {
    expect(extraMapStats('energy')).toEqual([{ value: '49', label: 'refugee villages' }])
    expect(extraMapStats('mep')).toEqual([])
  })
})

describe('O&M Gantt and gallery lists', () => {
  it('keeps the bar text, summary and each point as its own row', () => {
    const rows = ganttRows(
      raw<{ flag: { rows: [string, number, number, string, string, string[]][] } }>('om', 'D').flag
        .rows,
      (decimal: number) => `${Math.floor(decimal)}-01-01T00:00:00.000Z`,
    )
    expect(rows).toHaveLength(3)
    for (const row of rows) {
      expect(row.barText).toBeTruthy()
      expect(row.points.length).toBeGreaterThan(0)
      expect(JSON.stringify(row.points)).not.toContain('; ')
    }
  })
  it('gallery points', () => {
    expect(galleryPoints(['a', 'b'])).toEqual([{ text: 'a' }, { text: 'b' }])
    expect(galleryPoints(undefined)).toEqual([])
  })
})

describe('map heading counts become tokens', () => {
  it('Energy and MEP', () => {
    expect(mapHeadingTokens('energy', 'Energy work in 28 districts')).toBe(
      'Energy work in {districts} districts',
    )
    expect(mapHeadingTokens('mep', 'MEP work in 17 districts and two countries abroad')).toBe(
      'MEP work in {districts} districts and {abroad} countries abroad',
    )
    expect(mapHeadingTokens('om', 'Along the whole BRT route')).toBe('Along the whole BRT route')
  })
})
