import { describe, expect, it } from 'vitest'

import { formatKw, mapStats, siteCount, sumKw } from '@/lib/businessTotals'

describe('own-site totals', () => {
  it('sums the three Energy own sites to 193 kW (121 + 48 + 24)', () => {
    expect(sumKw([{ kw: 121 }, { kw: 48 }, { kw: 24 }])).toBe(193)
    expect(siteCount([1, 2, 3])).toBe(3)
  })
  it('ignores missing and broken sizes', () => {
    expect(sumKw([{ kw: null }, {}, { kw: Number.NaN }, { kw: 2.5 }])).toBe(2.5)
    expect(sumKw([])).toBe(0)
  })
  it('avoids float noise', () => {
    expect(sumKw([{ kw: 0.1 }, { kw: 0.2 }])).toBe(0.3)
  })
  it('formats', () => {
    expect(formatKw(193)).toBe('193')
    expect(formatKw(1200)).toBe('1,200')
    expect(formatKw(2.5)).toBe('2.5')
  })
})

describe('mapStats', () => {
  it('counts distinct districts and provinces, and places abroad separately', () => {
    const stats = mapStats([
      { abroad: false, province: 'kp', districtIds: ['peshawar'] },
      { abroad: false, province: 'kp', districtIds: ['swat', 'peshawar'] },
      { abroad: false, province: 'pj', districtIds: ['lahore'] },
      { abroad: true, province: null, districtIds: [] },
      { abroad: true, province: null, districtIds: [] },
    ])
    expect(stats).toEqual({ districts: 3, provinces: 2, abroad: 2 })
  })
  it('is all zeros with no sites', () => {
    expect(mapStats([])).toEqual({ districts: 0, provinces: 0, abroad: 0 })
  })
})
