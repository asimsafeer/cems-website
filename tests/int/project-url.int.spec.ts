import { describe, expect, it } from 'vitest'

import { DEFAULT_STATE, type FilterState } from '@/lib/project-filters'
import {
  type ValidValues,
  explorerHref,
  parseProjectUrl,
  serialiseProjectUrl,
} from '@/lib/project-url'

const valid: ValidValues = {
  biz: new Set(['energy', 'mep', 'om', 'hospitality', 'poultry']),
  sector: new Set(['healthcare', 'hydropower']),
  region: new Set(['kp', 'bl']),
  years: new Set([2019, 2020, 2021]),
}
const parse = (query: string) => parseProjectUrl(new URLSearchParams(query), valid)

describe('parseProjectUrl', () => {
  it('an empty address is the default state', () => {
    expect(parse('')).toEqual(DEFAULT_STATE)
  })
  it('reads every control', () => {
    expect(
      parse(
        'q=solar&biz=energy,mep&sector=hydropower&region=kp&year=2020&doc=1&sort=newest&view=list&show=36',
      ),
    ).toEqual({
      q: 'solar',
      biz: ['energy', 'mep'],
      sector: ['hydropower'],
      region: ['kp'],
      year: 2020,
      doc: true,
      sort: 'newest',
      view: 'list',
      show: 36,
    })
  })
  it('ignores malformed or unknown values without throwing', () => {
    const state = parse(
      'year=abc&sort=zzz&biz=nope&view=grid&show=-5&doc=yes&sector=,,&region=kp,xx',
    )
    expect(state.year).toBeNull()
    expect(state.sort).toBe('featured')
    expect(state.biz).toEqual([])
    expect(state.view).toBe('cards')
    expect(state.show).toBe(12)
    expect(state.doc).toBe(false)
    expect(state.sector).toEqual([])
    expect(state.region).toEqual(['kp'])
  })
  it('ignores a year that no project has, a fractional year and a huge show', () => {
    expect(parse('year=1999').year).toBeNull()
    expect(parse('year=2020.5').year).toBeNull()
    expect(parse('show=999999').show).toBeLessThanOrEqual(2000)
    expect(parse('show=3').show).toBe(12)
    expect(parse('show=abc').show).toBe(12)
  })
  it('removes duplicates and trims the search', () => {
    expect(parse('biz=energy,energy,mep').biz).toEqual(['energy', 'mep'])
    expect(parse('q=%20%20hello%20').q).toBe('hello')
    expect(parse(`q=${'a'.repeat(500)}`).q).toHaveLength(100)
  })
})

describe('serialiseProjectUrl', () => {
  it('leaves out defaults', () => {
    expect(serialiseProjectUrl(DEFAULT_STATE)).toBe('')
  })
  it('round trips any valid state', () => {
    const states: FilterState[] = [
      { ...DEFAULT_STATE, q: 'solar panels', biz: ['mep', 'energy'], sort: 'az' },
      {
        ...DEFAULT_STATE,
        sector: ['healthcare', 'hydropower'],
        region: ['bl'],
        year: 2021,
        doc: true,
      },
      { ...DEFAULT_STATE, view: 'list', show: 48 },
      { ...DEFAULT_STATE, q: 'a&b=c#d, e' },
    ]
    for (const state of states) {
      const back = parse(serialiseProjectUrl(state))
      expect(back).toEqual({
        ...state,
        biz: [...state.biz].sort(),
        sector: [...state.sector].sort(),
        region: [...state.region].sort(),
      })
    }
  })
  it('is stable: same state, same text', () => {
    const a = serialiseProjectUrl({ ...DEFAULT_STATE, biz: ['mep', 'energy'] })
    const b = serialiseProjectUrl({ ...DEFAULT_STATE, biz: ['energy', 'mep'] })
    expect(a).toBe(b)
    expect(a).toBe('biz=energy,mep')
  })
})

describe('explorerHref', () => {
  it('links to the explorer with filters set', () => {
    expect(explorerHref({ biz: ['hospitality', 'poultry'] })).toBe(
      '/projects?biz=hospitality,poultry#explore',
    )
    expect(explorerHref({})).toBe('/projects#explore')
  })
})
