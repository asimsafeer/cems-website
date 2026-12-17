import { describe, expect, it } from 'vitest'

import { solarDefaults as d } from '@/lib/solarDefaults'
import {
  type SolarConfig,
  calcSolar,
  estimateQuery,
  formatSolar,
  noteWithYield,
  panelTiles,
  validateUsage,
} from '@/lib/solar'

const config: SolarConfig = {
  yieldKwhPerKwYear: d.yieldKwhPerKwYear,
  panelKw: d.panelKw,
  areaM2PerKw: d.areaM2PerKw,
  co2TonnesPerKwYear: d.co2TonnesPerKwYear,
  treeTonnesPerYear: d.treeTonnesPerYear,
  inputMin: d.input.min,
  inputMax: d.input.max,
}

describe('calcSolar: worked examples from the plan (appendix E)', () => {
  it('Clinic, 6,000 kWh at 75%', () => {
    const r = calcSolar(6000, 0.75, config)
    const shown = formatSolar(r)
    expect(r.kw).toBeCloseTo(37.24, 2)
    expect(shown).toEqual({
      kw: '37',
      panels: '64',
      area: '205',
      generation: '54,000',
      co2: '42',
      trees: '1,887',
      share: '75%',
    })
  })

  it('Home, 450 kWh at 75%', () => {
    const shown = formatSolar(calcSolar(450, 0.75, config))
    expect(shown).toEqual({
      kw: '2.8',
      panels: '5',
      area: '15',
      generation: '4,050',
      co2: '3.1',
      // 141.56 rounds to 142 (the prototype's Math.round). The plan text said 141; the user chose round.
      trees: '142',
      share: '75%',
    })
  })

  it('500,000 kWh at 100%', () => {
    const shown = formatSolar(calcSolar(500000, 1, config))
    expect(shown.kw).toBe('4,138')
    expect(shown.panels).toBe('7,074')
    expect(shown.co2).toBe('4,614')
  })
})

describe('calcSolar: constants come from the config', () => {
  it('a different yield changes the results', () => {
    const base = calcSolar(6000, 0.75, config)
    const higher = calcSolar(6000, 0.75, { ...config, yieldKwhPerKwYear: 1600 })
    expect(higher.kw).toBeLessThan(base.kw)
    expect(higher.kw).toBeCloseTo((6000 * 12 * 0.75) / 1600, 6)
  })
})

describe('calcSolar: never NaN or Infinity', () => {
  const values = [
    Number.NaN,
    Number.POSITIVE_INFINITY,
    Number.NEGATIVE_INFINITY,
    -5,
    0,
    49,
    10_000_000,
  ]
  it.each(values)('monthly %s', (value) => {
    const r = calcSolar(value, 0.75, config)
    for (const n of Object.values(r)) expect(Number.isFinite(n)).toBe(true)
    expect(Object.values(formatSolar(r)).join(' ')).not.toMatch(/NaN|Infinity/)
  })
  it('clamps coverage and survives a broken config', () => {
    expect(calcSolar(6000, 5, config).sharePercent).toBe(100)
    expect(calcSolar(6000, -1, config).kw).toBe(0)
    const broken = { ...config, panelKw: 0, treeTonnesPerYear: 0, yieldKwhPerKwYear: 0 }
    const r = calcSolar(6000, 0.75, broken)
    for (const n of Object.values(r)) expect(Number.isFinite(n)).toBe(true)
  })
})

describe('validateUsage', () => {
  it.each([
    ['', null],
    ['   ', null],
    [null, null],
    ['abc', null],
    ['12abc', null],
  ])('%j has no usable value and a message', (raw, value) => {
    const result = validateUsage(raw, config)
    expect(result.value).toBe(value)
    expect(result.message).toBeTruthy()
  })

  it.each([
    ['0', 50],
    ['-20', 50],
    ['49', 50],
    ['10000000', 500000],
    [10_000_000, 500000],
  ])('%j is clamped to %i with an explanation', (raw, value) => {
    const result = validateUsage(raw, config)
    expect(result.value).toBe(value)
    expect(result.message).toMatch(/kWh/)
  })

  it.each([
    ['50', 50],
    ['500000', 500000],
    ['6,000', 6000],
    ['450.6', 451],
    [6000, 6000],
  ])('%j is accepted as %i without a message', (raw, value) => {
    expect(validateUsage(raw, config)).toEqual({ value, message: null })
  })
})

describe('helpers', () => {
  it('panel picture shows at most 60 tiles and counts the rest', () => {
    expect(panelTiles(64)).toEqual({ shown: 60, more: 4 })
    expect(panelTiles(5)).toEqual({ shown: 5, more: 0 })
    expect(panelTiles(Number.NaN)).toEqual({ shown: 0, more: 0 })
  })
  it('the note shows the current yield', () => {
    expect(noteWithYield('Based on about {yield} kWh a year per kW.', 1450)).toBe(
      'Based on about 1,450 kWh a year per kW.',
    )
    expect(noteWithYield('Based on {yield}.', 1600)).toBe('Based on 1,600.')
  })
  it('the enquiry link carries the estimate', () => {
    const query = estimateQuery(calcSolar(6000, 0.75, config))
    const params = new URLSearchParams(query)
    expect(params.get('business')).toBe('energy')
    expect(params.get('estimate-kw')).toBe('37')
    expect(params.get('estimate-kwh')).toBe('6000')
    expect(params.get('estimate-cover')).toBe('75')
  })
})
