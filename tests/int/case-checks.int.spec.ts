import { describe, expect, it } from 'vitest'

import { type CaseCheckInput, checkCaseNumbers, textProblems } from '@/lib/case-checks'

const base = (): CaseCheckInput => ({
  projects: [
    { title: 'Kari Mashkur', sector: 'hydropower', businesses: ['energy'], figure: 440 },
    { title: 'Gabral Kalam', sector: 'hydropower', businesses: ['energy', 'mep'], figure: 110 },
    { title: 'Daral Khwar', sector: 'hydropower', businesses: ['energy', 'mep'], figure: 37 },
    { title: 'Karora', sector: 'hydropower', businesses: ['energy', 'mep'], figure: 11.8 },
    ...['A', 'B', 'C', 'D', 'E'].map((t) => ({
      title: t,
      sector: 'hydropower',
      businesses: ['mep'],
      figure: null,
    })),
  ],
  farms: [
    { birdsPerFlock: 102000, flocksPerYear: 6 },
    { birdsPerFlock: 26000, flocksPerYear: 6 },
  ],
  stats: {
    'hydropower-mw': 599,
    'solar-facilities': 92,
    'health-facilities': 16,
    'education-facilities': 76,
    'birds-per-year': 768000,
    'own-solar-kw': 193,
    'solar-mw': 5.2,
  },
  caseFigures: {
    Hydropower: [
      { value: 599, label: 'auxiliary systems designed' },
      { value: 4, label: 'plants for PEDO' },
      { value: 8, label: 'plants with MEP design' },
    ],
    'UNHCR solarisation': [
      { value: 5.2, label: 'of solar' },
      { value: 92, label: 'facilities' },
    ],
    'King Khalid Airport': [{ value: 17, label: 'hospitals' }],
    'Our hotel and farms': [
      { value: 33, label: 'rooms and huts at Florid' },
      { value: 768000, label: 'birds a year' },
      { value: 193, label: 'of our own solar' },
    ],
  },
  tiles: [
    { label: 'Health', count: 16 },
    { label: 'Education', count: 76 },
  ],
})

describe('checkCaseNumbers', () => {
  it('599 MW = 440 + 110 + 37 + 11.8, 92 = 16 + 76, 768,000 = 128,000 x 6', () => {
    const results = checkCaseNumbers(base())
    expect(results.filter((r) => !r.ok)).toEqual([])
    expect(results.find((r) => r.id === 'hydropower MW')?.detail).toContain('598.8')
  })
  it('catches a number that drifts from the data', () => {
    const input = base()
    input.projects = input.projects.map((p) => (p.title === 'Karora' ? { ...p, figure: 5 } : p))
    input.farms = input.farms.map((f, i) => (i === 1 ? { ...f, flocksPerYear: 7 } : f))
    input.tiles = [{ label: 'Health', count: 10 }]
    const failed = checkCaseNumbers(input)
      .filter((r) => !r.ok)
      .map((r) => r.id)
    expect(failed).toEqual(
      expect.arrayContaining(['hydropower MW', 'birds a year', 'UNHCR facilities']),
    )
  })
  it('numbers typed by editors are labelled as such', () => {
    const editor = checkCaseNumbers(base()).filter((r) => r.basis === 'editor')
    expect(editor.map((r) => r.id)).toContain('airport hospitals')
  })
  it('a missing figure fails instead of passing quietly', () => {
    const input = base()
    delete input.caseFigures.Hydropower
    expect(checkCaseNumbers(input).filter((r) => !r.ok).length).toBeGreaterThan(0)
  })
})

describe('textProblems', () => {
  const ok = {
    title: 'Solar for a clinic',
    client: 'UNHCR',
    text: 'Panels on the roof.',
    businesses: ['energy'],
  }
  it('clean text has no problems', () => expect(textProblems(ok)).toEqual([]))
  it('flags money, PO numbers and personal emails', () => {
    expect(textProblems({ ...ok, text: 'Contract of PKR 12,000,000' }).length).toBeGreaterThan(0)
    expect(textProblems({ ...ok, text: 'See PO-2025-441' }).length).toBeGreaterThan(0)
    expect(textProblems({ ...ok, text: 'Write to sana@gmail.com' }).length).toBeGreaterThan(0)
  })
  it('BRT work names only TransPeshawar and no partners, and lives under O&M', () => {
    const brt = {
      title: 'Peshawar BRT generators',
      client: 'TransPeshawar',
      text: '',
      businesses: ['om'],
    }
    expect(textProblems(brt)).toEqual([])
    expect(textProblems({ ...brt, client: 'Some Contractor' })).toHaveLength(1)
    expect(textProblems({ ...brt, text: 'Delivered with a joint venture partner.' })).toHaveLength(
      1,
    )
    expect(textProblems({ ...brt, businesses: ['energy'] }).length).toBeGreaterThan(0)
  })
})
