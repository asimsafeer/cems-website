'use client'

import type { TeamUnit } from '@/lib/pages/team'
import { TEAM_LABELS as L } from './labels'
import { GearAvatar, unitBadge } from './Avatar'
import { useTeamState } from './TeamContext'

type Person = { name: string; title: string }

/**
 * The avatars in the hero: the director and the CEO in the middle, a ring of unit heads around
 * them. Every name is written under its gear (not only on hover), so it reads on a touch screen
 * too. Selecting a gear opens that unit in the organogram. Still: nothing moves by itself.
 */
export function Crowd({
  director,
  ceo,
  units,
}: {
  director: Person | null
  ceo: Person | null
  units: TeamUnit[]
}) {
  const { selectUnit } = useTeamState()
  const go = (id: string) => {
    const el = document.getElementById(id)
    el?.scrollIntoView({
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
    })
  }
  const step = 360 / Math.max(units.length, 1)
  return (
    <ul aria-label={L.crowdLabel} className="crowd">
      {director ? (
        <li style={{ left: '50%', top: '27%', width: '22%' }}>
          <button type="button" onClick={() => go('leadership')}>
            <GearAvatar color="#EA7622" dark lead />
            <span className="crowd__name">
              <span className="sr-only">{L.director}: </span>
              {director.name}
            </span>
          </button>
        </li>
      ) : null}
      {ceo ? (
        <li style={{ left: '50%', top: '62%', width: '26%' }}>
          <button type="button" onClick={() => go('leadership')}>
            <GearAvatar color="#EA7622" dark lead />
            <span className="crowd__name">
              <span className="sr-only">{L.ceo}: </span>
              {ceo.name}
            </span>
          </button>
        </li>
      ) : null}
      {units.map((unit, index) => {
        if (!unit.head) return null
        const angle = ((-90 + step / 2 + index * step) * Math.PI) / 180
        return (
          <li
            key={unit.slug}
            style={{
              left: `${50 + 42 * Math.cos(angle)}%`,
              top: `${50 + 42 * Math.sin(angle)}%`,
              width: '15%',
            }}
          >
            <button
              type="button"
              onClick={() => {
                selectUnit(unit.slug)
                go('organogram')
              }}
            >
              <GearAvatar badge={unitBadge(unit)} color={unit.color} dark photo={unit.head.photo} />
              <span className="crowd__name">
                <span className="sr-only">{unit.headTitle || `${L.headOf} ${unit.name}`}: </span>
                {unit.head.name}
              </span>
            </button>
          </li>
        )
      })}
    </ul>
  )
}
