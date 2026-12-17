'use client'

import Link from 'next/link'
import { type ReactNode, useRef, useState } from 'react'

import { useAutoplay } from '@/lib/useAutoplay'

export type OrbitItem = {
  id: string
  /** Accessible name and caption, for example "CEMS Energy". */
  label: string
  /** A link target. Without one the planet is a button that points the needle at it. */
  href?: string
  /** The planet's picture (a logo), rendered on the server. */
  node: ReactNode
}

type Props = {
  items: OrbitItem[]
  /** Centre of the ring. */
  hub: ReactNode
  /** Accessible name of the group. */
  label: string
  intervalMs?: number
  /** Extra content under the caption for the planet the needle points at (a link, for example). */
  captionExtra?: (item: OrbitItem, index: number) => ReactNode
}

const RADIUS = 37.5 // percent of the box, as in the prototype

/** Position of planet `index` of `count`, starting at 12 o'clock and going clockwise. */
export function planetPosition(index: number, count: number): { left: number; top: number } {
  const angle = ((index * 360) / Math.max(count, 1) - 90) * (Math.PI / 180)
  return { left: 50 + RADIUS * Math.cos(angle), top: 50 + RADIUS * Math.sin(angle) }
}

/**
 * Next cumulative needle angle when pointing at `target`. The angle only ever grows, so the needle
 * keeps turning clockwise instead of swinging back through the whole circle.
 */
export function nextSpin(spin: number, current: number, target: number, count: number): number {
  if (count <= 0) return spin
  const steps = (((target - current) % count) + count) % count
  return spin + steps * (360 / count)
}

/**
 * A ring of linked planets with a needle that points at one of them in turn. Autoplay is safe (it
 * pauses on hover or keyboard focus, off screen and in a hidden tab, never runs under reduced
 * motion) and has a visible pause button. The caption names the current planet and is not a live
 * region, so nothing is announced as it turns.
 */
export function Orbit({ items, hub, label, intervalMs = 3000, captionExtra }: Props) {
  const rootRef = useRef<HTMLDivElement>(null)
  const [state, setState] = useState({ index: 0, spin: 0 })
  const [paused, setPaused] = useState(false)
  const count = items.length

  const point = (target: number) =>
    setState((s) =>
      s.index === target ? s : { index: target, spin: nextSpin(s.spin, s.index, target, count) },
    )

  const { handlers } = useAutoplay({
    ref: rootRef,
    intervalMs,
    paused,
    onTick: () => point((state.index + 1) % Math.max(count, 1)),
  })

  if (count === 0) return null
  const current = items[state.index] ?? items[0]

  return (
    <div className="orbit-wrap" {...handlers}>
      <div ref={rootRef} aria-label={label} className="orbit" role="group">
        <svg aria-hidden="true" className="orbit__ring" focusable="false" viewBox="0 0 400 400">
          <circle className="orbit__track" cx="200" cy="200" r="150" />
          <circle className="orbit__rim" cx="200" cy="200" r="188" />
          <g className="orbit__needle" style={{ transform: `rotate(${state.spin}deg)` }}>
            <path d="M200 200 L200 62" />
          </g>
        </svg>
        <div className="orbit__hub">{hub}</div>
        {items.map((item, index) => {
          const { left, top } = planetPosition(index, count)
          const common = {
            'aria-label': item.label,
            className: 'orbit__planet',
            'data-active': index === state.index ? 'true' : 'false',
            style: { left: `${left}%`, top: `${top}%` },
            onFocus: () => point(index),
            onPointerEnter: () => point(index),
          } as const
          if (item.href === undefined) {
            return (
              <button key={item.id} type="button" {...common} onClick={() => point(index)}>
                {item.node}
              </button>
            )
          }
          // A link to an anchor on this page must be a plain <a>: the browser then sets :target
          // (the highlight) and scrolls, which a client-side router push does not do.
          const Tag = item.href.startsWith('#') ? 'a' : Link
          return (
            <Tag key={item.id} href={item.href} {...common}>
              {item.node}
            </Tag>
          )
        })}
      </div>
      <div className="orbit__foot">
        <p className="orbit__caption">{current?.label}</p>
        {current && captionExtra ? captionExtra(current, state.index) : null}
        {count > 1 ? (
          <button
            aria-label={paused ? 'Play the rotation' : 'Pause the rotation'}
            aria-pressed={paused}
            className="icon-btn orbit__pause"
            type="button"
            onClick={() => setPaused((p) => !p)}
          >
            <span aria-hidden="true">{paused ? '▶' : '❚❚'}</span>
          </button>
        ) : null}
      </div>
    </div>
  )
}
