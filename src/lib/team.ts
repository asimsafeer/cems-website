/**
 * Team page logic, pure so it is unit tested: who is in each unit, how big each unit is, and one
 * dot per distinct person. A person in two units (for example in Business Development and in
 * Systems) is one dot that belongs to both, so the total never counts anyone twice.
 */

export type TeamPersonInput = {
  id: number
  name: string
  title: string
  unitIds: number[]
}

export type TeamUnitInput = {
  id: number
  slug: string
  group: 'biz' | 'corp'
  headId: number | null
  staffCount: number
}

export type DotKind = 'director' | 'ceo' | 'head' | 'person' | 'staff'

export type Dot = {
  kind: DotKind
  /** Slugs of the units this dot belongs to (a shared person has more than one). */
  units: string[]
}

export type UnitStats = {
  slug: string
  /** Named people other than the head. */
  memberIds: number[]
  staffCount: number
  /** Head, named members and unnamed staff. A shared person counts in each unit they belong to. */
  size: number
}

export type TeamTotals = {
  dots: Dot[]
  total: number
  leaders: number
  units: UnitStats[]
}

const toCount = (value: number | null | undefined) =>
  Number.isFinite(value) && (value as number) > 0 ? Math.floor(value as number) : 0

export function buildTeamTotals(args: {
  units: TeamUnitInput[]
  people: TeamPersonInput[]
  directorId: number | null
  ceoId: number | null
}): TeamTotals {
  const { units, people, directorId, ceoId } = args
  const dots: Dot[] = []
  const seen = new Map<number, Dot>()
  const named = new Set<number>()

  const place = (id: number, kind: DotKind, unit: string | null) => {
    const existing = seen.get(id)
    if (existing) {
      if (unit && !existing.units.includes(unit)) existing.units.push(unit)
      return
    }
    const dot: Dot = { kind, units: unit ? [unit] : [] }
    seen.set(id, dot)
    dots.push(dot)
  }

  if (directorId !== null) place(directorId, 'director', null)
  if (ceoId !== null) place(ceoId, 'ceo', null)

  const stats: UnitStats[] = []
  for (const unit of units) {
    const memberIds = people
      .filter((p) => p.unitIds.includes(unit.id) && p.id !== unit.headId)
      .map((p) => p.id)
      .filter((id) => id !== directorId && id !== ceoId)
    if (unit.headId !== null) place(unit.headId, 'head', unit.slug)
    for (const id of memberIds) place(id, 'person', unit.slug)
    const staffCount = toCount(unit.staffCount)
    for (let i = 0; i < staffCount; i += 1) dots.push({ kind: 'staff', units: [unit.slug] })
    stats.push({
      slug: unit.slug,
      memberIds,
      staffCount,
      size: (unit.headId !== null ? 1 : 0) + memberIds.length + staffCount,
    })
    for (const id of memberIds) named.add(id)
  }

  const leaders =
    (directorId !== null ? 1 : 0) +
    (ceoId !== null ? 1 : 0) +
    new Set(units.map((u) => u.headId).filter((id): id is number => id !== null)).size

  return { dots, total: dots.length, leaders, units: stats }
}

/** A dot belongs to the highlighted leader's people. */
export function dotHighlighted(dot: Dot, leader: 'director' | 'ceo' | string): boolean {
  if (leader === 'director') return true
  if (leader === 'ceo') return dot.kind !== 'director' && dot.kind !== 'ceo'
  return dot.units.includes(leader)
}

/** How many people a leader leads, for the caption. */
export function ledCount(totals: TeamTotals, leader: 'director' | 'ceo' | string): number {
  if (leader === 'director') return totals.total
  if (leader === 'ceo') return totals.dots.filter((d) => dotHighlighted(d, 'ceo')).length
  return totals.dots.filter((d) => dotHighlighted(d, leader)).length
}
