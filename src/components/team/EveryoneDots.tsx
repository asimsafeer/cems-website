'use client'

import type { Dot } from '@/lib/team'
import { dotHighlighted } from '@/lib/team'
import type { TeamUnit } from '@/lib/pages/team'

import { GearAvatar, unitBadge } from './Avatar'
import { TEAM_LABELS as L } from './labels'
import { useTeamState } from './TeamContext'

type Leader = {
  key: string
  name: string
  role: string
  unit?: TeamUnit
}

/**
 * One dot for every person. A leader button lights the dots of the people they lead; a person who
 * belongs to two units is one dot that lights for both. The dots are decoration: the numbers are in
 * the sentence under them and in the list of leaders.
 */
export function EveryoneDots({
  dots,
  total,
  units,
  director,
  ceo,
}: {
  dots: Dot[]
  total: number
  units: TeamUnit[]
  director: { name: string } | null
  ceo: { name: string } | null
}) {
  const { leader, selectLeader } = useTeamState()

  const leaders: Leader[] = [
    ...(director ? [{ key: 'director', name: director.name, role: L.director }] : []),
    ...(ceo ? [{ key: 'ceo', name: ceo.name, role: L.ceo }] : []),
    ...units
      .filter((u) => u.head)
      .map((u) => ({
        key: u.slug,
        name: u.head?.name ?? '',
        role: u.headTitle || `${L.headOf} ${u.name}`,
        unit: u,
      })),
  ]

  const active = leaders.find((l) => l.key === leader)
  const lit = active ? dots.filter((d) => dotHighlighted(d, active.key)).length : 0
  const colour = (d: Dot) => units.find((u) => u.slug === d.units[0])?.color
  const unitOf = (key: string) => units.find((u) => u.slug === key)

  const caption = !active
    ? L.dotsPick
    : active.key === 'director'
      ? `${active.name} ${L.oversees} ${total} ${L.people} at CEMS.`
      : active.key === 'ceo'
        ? `${active.name} ${L.leadsEveryone}`
        : `${active.name} ${L.leads} ${lit} ${lit === 1 ? L.person : L.people} ${L.in} ${unitOf(active.key)?.name ?? ''}.`

  if (total === 0) return <p className="team-empty">{L.noUnits}</p>

  return (
    <div className="dotgrid">
      <div aria-label={L.leadersLabel} className="leaders" role="group">
        {leaders.map((l) => (
          <button
            aria-pressed={leader === l.key}
            className="team-person"
            key={l.key}
            type="button"
            onClick={() => selectLeader(leader === l.key ? '' : l.key)}
          >
            <span className="team-person__av">
              <GearAvatar
                badge={l.unit ? unitBadge(l.unit) : null}
                color={l.unit?.color ?? '#EA7622'}
                lead={!l.unit}
                photo={l.unit?.head?.photo ?? null}
              />
            </span>
            <span>
              <b>{l.name}</b>
              <span>{l.role}</span>
            </span>
          </button>
        ))}
      </div>
      <div>
        <div aria-hidden="true" className={`team-dots${active ? ' focus' : ''}`}>
          {dots.map((d, i) => (
            <i
              className={`${d.kind === 'director' || d.kind === 'ceo' ? 'dot--lead' : ''}${active && dotHighlighted(d, active.key) ? ' hl' : ''}`}
              key={i}
              style={
                d.kind === 'director' || d.kind === 'ceo' ? undefined : { background: colour(d) }
              }
            />
          ))}
        </div>
        <p aria-live="polite" className="dcap">
          {caption}
        </p>
      </div>
    </div>
  )
}
