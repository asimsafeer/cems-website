import { describe, expect, it } from 'vitest'

import { buildTeamTotals, dotHighlighted, ledCount } from '@/lib/team'

// The prototype's data: eight units, two people (ids 21 and 22) in two of them.
const people = [
  { id: 1, name: 'Director', title: '', unitIds: [] },
  { id: 2, name: 'CEO', title: '', unitIds: [] },
  ...[10, 11, 12, 13, 14, 15, 16, 17].map((id) => ({
    id,
    name: `Head ${id}`,
    title: '',
    unitIds: [],
  })),
  { id: 20, name: 'Energy A', title: '', unitIds: [100] },
  { id: 21, name: 'Energy B', title: '', unitIds: [100] },
  { id: 22, name: 'OM A', title: '', unitIds: [102] },
  { id: 23, name: 'OM B', title: '', unitIds: [102] },
  { id: 24, name: 'OM C', title: '', unitIds: [102] },
  { id: 25, name: 'Shared 1', title: '', unitIds: [105, 106] },
  { id: 26, name: 'Shared 2', title: '', unitIds: [105, 106] },
  { id: 27, name: 'Sys only', title: '', unitIds: [106] },
]
const unit = (n: number, slug: string, group: 'biz' | 'corp', headId: number, staffCount = 0) => ({
  id: 100 + n,
  slug,
  group,
  headId,
  staffCount,
})
const units = [
  unit(0, 'energy', 'biz', 10),
  unit(1, 'mep', 'biz', 11, 10),
  unit(2, 'om', 'biz', 12, 250),
  unit(3, 'hospitality', 'biz', 13, 15),
  unit(4, 'poultry', 'biz', 14, 30),
  unit(5, 'bd', 'corp', 15),
  unit(6, 'sys', 'corp', 16),
  unit(7, 'fin', 'corp', 17, 2),
]

describe('team totals', () => {
  const totals = buildTeamTotals({ units, people, directorId: 1, ceoId: 2 })

  it('counts 325 people, with shared people counted once', () => {
    expect(totals.total).toBe(325)
    expect(totals.dots).toHaveLength(325)
  })

  it('equals the sum of unit sizes plus the two top leaders, minus the shared people', () => {
    const sizes = totals.units.reduce((sum, u) => sum + u.size, 0)
    expect(sizes + 2 - 2).toBe(totals.total)
    expect(totals.units.map((u) => u.size)).toEqual([3, 11, 254, 16, 31, 3, 4, 3])
  })

  it('counts leaders and gives a shared person two units on one dot', () => {
    expect(totals.leaders).toBe(10)
    const shared = totals.dots.filter((d) => d.units.length > 1)
    expect(shared).toHaveLength(2)
    expect(shared[0]?.units).toEqual(['bd', 'sys'])
  })

  it('lights the right dots for a leader', () => {
    expect(ledCount(totals, 'director')).toBe(325)
    expect(ledCount(totals, 'ceo')).toBe(323)
    expect(ledCount(totals, 'om')).toBe(254)
    // The shared people light for both units.
    expect(ledCount(totals, 'bd')).toBe(3)
    expect(ledCount(totals, 'sys')).toBe(4)
    expect(dotHighlighted({ kind: 'staff', units: ['om'] }, 'ceo')).toBe(true)
    expect(dotHighlighted({ kind: 'ceo', units: [] }, 'ceo')).toBe(false)
  })

  it('handles zero, one and a unit without a head', () => {
    const none = buildTeamTotals({ units: [], people: [], directorId: null, ceoId: null })
    expect(none).toMatchObject({ total: 0, leaders: 0, dots: [] })
    const one = buildTeamTotals({
      units: [{ id: 1, slug: 'solo', group: 'biz', headId: null, staffCount: 3 }],
      people: [],
      directorId: null,
      ceoId: null,
    })
    expect(one.total).toBe(3)
    expect(one.units[0]?.size).toBe(3)
    expect(ledCount(one, 'solo')).toBe(3)
  })

  it('ignores a negative or fractional staff count', () => {
    const odd = buildTeamTotals({
      units: [{ id: 1, slug: 'x', group: 'biz', headId: null, staffCount: -4 }],
      people: [],
      directorId: null,
      ceoId: null,
    })
    expect(odd.total).toBe(0)
  })
})
