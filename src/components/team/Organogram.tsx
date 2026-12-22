'use client'

import { useRef, useState, type KeyboardEvent } from 'react'

import type { TeamUnit } from '@/lib/pages/team'

import { GearAvatar, UnitMark, unitBadge } from './Avatar'
import { TEAM_LABELS as L } from './labels'
import { useTeamState } from './TeamContext'
import { GEAR_12, GEAR_16 } from '@/lib/gear'

type Group = 'all' | 'biz' | 'corp'

const position = (index: number, count: number): [number, number] => {
  const step = 360 / Math.max(count, 1)
  const angle = ((-90 + step / 2 + index * step) * Math.PI) / 180
  return [50 + 38 * Math.cos(angle), 52 + 38 * Math.sin(angle)]
}

/**
 * The organisation as a wheel: the chief executive in the hub, a gear for each business and
 * function, a panel with who leads it and who works in it. Every gear is a button; the arrow keys
 * move around the wheel, Home and End jump to the ends. The chips narrow the wheel to businesses or
 * company-wide functions, dim the rest (`aria-disabled`, out of the tab order) and keep the panel
 * on a gear that is still shown. Nothing spins or flows.
 */
export function Organogram({
  units,
  director,
  ceo,
}: {
  units: TeamUnit[]
  director: { name: string } | null
  ceo: { name: string } | null
}) {
  const { unit: selectedSlug, selectUnit } = useTeamState()
  const [group, setGroup] = useState<Group>('all')
  const refs = useRef(new Map<string, HTMLButtonElement>())

  const shown = (u: TeamUnit) => group === 'all' || u.group === group
  const selected = units.find((u) => u.slug === selectedSlug) ?? units[0]
  const enabled = units.filter(shown)

  const choose = (next: Group) => {
    setGroup(next)
    const keep = next === 'all' || selected?.group === next
    if (!keep) {
      const first = units.find((u) => u.group === next)
      if (first) selectUnit(first.slug)
    }
  }

  const onKey = (event: KeyboardEvent, slug: string) => {
    const at = enabled.findIndex((u) => u.slug === slug)
    let target = -1
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') target = (at + 1) % enabled.length
    else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp')
      target = (at - 1 + enabled.length) % enabled.length
    else if (event.key === 'Home') target = 0
    else if (event.key === 'End') target = enabled.length - 1
    if (target < 0) return
    event.preventDefault()
    const next = enabled[target]
    if (next) {
      selectUnit(next.slug)
      refs.current.get(next.slug)?.focus()
    }
  }

  if (units.length === 0) return <p className="team-empty">{L.noUnits}</p>

  const tabStop = selected && shown(selected) ? selected.slug : enabled[0]?.slug

  return (
    <>
      <div aria-label={L.filterLabel} className="team-chips" role="group">
        {(
          [
            ['all', L.filterAll],
            ['biz', L.filterBiz],
            ['corp', L.filterCorp],
          ] as const
        ).map(([key, label]) => (
          <button aria-pressed={group === key} key={key} type="button" onClick={() => choose(key)}>
            {label}
          </button>
        ))}
      </div>
      <div className="ograd">
        <div className="wcol">
          {director ? (
            <>
              <div className="dirnode">
                <span className="dirnode__av">
                  <GearAvatar color="#EA7622" dark lead />
                </span>
                <span>
                  <small>{L.director}</small>
                  <strong>{director.name}</strong>
                </span>
              </div>
              <div aria-hidden="true" className="dline" />
            </>
          ) : null}
          <div aria-label={L.wheelLabel} className="wheel" role="group">
            <svg
              aria-hidden="true"
              className="links2"
              focusable="false"
              preserveAspectRatio="none"
              viewBox="0 0 100 100"
            >
              <path className="lk" d="M50 0 L50 35" />
              {units.map((u, i) => {
                const [x, y] = position(i, units.length)
                return (
                  <path
                    className={`lk${u.slug === selected?.slug ? ' on' : ''}`}
                    d={`M50 52 L${x} ${y}`}
                    key={u.slug}
                  />
                )
              })}
            </svg>
            <div className="hub" style={{ top: '52%' }}>
              <svg aria-hidden="true" className="ga big" focusable="false" viewBox="0 0 100 100">
                <path d={GEAR_16} fill="#EA7622" />
                <circle cx="50" cy="50" fill="#262626" r="40" />
              </svg>
              {ceo ? (
                <div className="hub__who">
                  <small>{L.ceo}</small>
                  <strong>{ceo.name}</strong>
                </div>
              ) : null}
            </div>
            {units.map((u, i) => {
              const [x, y] = position(i, units.length)
              const on = shown(u)
              return (
                <button
                  aria-disabled={on ? undefined : true}
                  aria-pressed={u.slug === selected?.slug}
                  className={`unit${on ? '' : ' dim'}`}
                  key={u.slug}
                  ref={(el) => {
                    if (el) refs.current.set(u.slug, el)
                    else refs.current.delete(u.slug)
                  }}
                  style={{ left: `${x}%`, top: `${y}%` }}
                  tabIndex={on && u.slug === tabStop ? 0 : -1}
                  type="button"
                  onClick={() => on && selectUnit(u.slug)}
                  onKeyDown={(event) => on && onKey(event, u.slug)}
                >
                  <span className="gw">
                    <svg aria-hidden="true" className="ga" focusable="false" viewBox="0 0 100 100">
                      <path className="teeth" d={GEAR_12} fill={u.color} />
                      <circle cx="50" cy="50" fill="#2a2a2a" r="38" />
                    </svg>
                    <UnitMark unit={u} />
                  </span>
                  <span className="lbl">{u.shortName || u.name}</span>
                </button>
              )
            })}
          </div>
        </div>
        <div aria-live="polite" className="opanel">
          {selected ? <UnitPanel unit={selected} /> : null}
        </div>
      </div>
    </>
  )
}

function UnitPanel({ unit }: { unit: TeamUnit }) {
  return (
    <>
      <div className="ohead">
        <span className="ohead__av">
          <GearAvatar badge={unitBadge(unit)} color={unit.color} dark photo={unit.head?.photo} />
        </span>
        <div>
          <div className="team-role">{unit.headTitle || `${L.headOf} ${unit.name}`}</div>
          <h3>{unit.head ? unit.head.name : unit.name}</h3>
          <div className="oname">
            {unit.size} {unit.size === 1 ? L.person : L.people} {L.in} {unit.name}
          </div>
        </div>
      </div>
      {unit.description ? <p className="odesc">{unit.description}</p> : null}
      {unit.head ? null : <p className="none">{L.noHead}</p>}
      {unit.members.length > 0 ? (
        <ul className="olist">
          {unit.members.map((m) => (
            <li key={m.id}>
              <span className="olist__av">
                <GearAvatar color={unit.color} dark photo={m.photo} />
              </span>
              <span>
                <b>{m.name}</b>
                {m.title ? <span>{m.title}</span> : null}
              </span>
            </li>
          ))}
        </ul>
      ) : null}
      {unit.staffCount > 0 ? (
        <div className="staff">
          <div className="fig">{unit.staffCount}</div>
          <span>{unit.staffLabel || `${unit.staffCount === 1 ? L.person : L.people}`}</span>
        </div>
      ) : null}
    </>
  )
}
