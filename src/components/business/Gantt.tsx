'use client'

import { useEffect, useRef, useState } from 'react'

import { barGeometry, todayMarker } from '@/lib/gantt'
import type { BusinessPageData } from '@/lib/pages/business'

type GanttData = NonNullable<NonNullable<BusinessPageData['om']>['gantt']>
import { useReducedMotion } from '@/lib/useMotion'

/**
 * The contract timeline. Bars and year labels sit at their true place on the axis, worked out from
 * the real start and end dates; "today" comes from the visitor's own clock once the page is
 * running (the cached page never carries a stale date). A row is a button: it shows its scope.
 */
export function Gantt({ gantt }: { gantt: GanttData }) {
  const [selected, setSelected] = useState(0)
  const [now, setNow] = useState<Date | null>(null)
  const [grown, setGrown] = useState(true)
  const rootRef = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()

  // The clock is read after the page runs, so the cached page never carries a stale date.
  // eslint-disable-next-line react-hooks/set-state-in-effect -- reading the clock is the point
  useEffect(() => setNow(new Date()), [])
  useEffect(() => {
    const el = rootRef.current
    if (!el || reduced || typeof IntersectionObserver === 'undefined') return
    if (el.getBoundingClientRect().top < window.innerHeight) return
    setGrown(false)
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return
        setGrown(true)
        observer.disconnect()
      },
      { threshold: 0.3 },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [reduced])

  if (gantt.rows.length === 0) return null
  const today = now ? todayMarker(now, gantt.scale) : null
  const row = gantt.rows[Math.min(selected, gantt.rows.length - 1)]
  if (!row) return null

  return (
    <div ref={rootRef} className="gantt">
      <div aria-hidden="true" className="gantt__axis">
        {gantt.ticks.map((tick, i) => (
          <span
            key={tick.year}
            data-edge={i === 0 ? 'start' : i === gantt.ticks.length - 1 ? 'end' : undefined}
            style={{ left: `${tick.left}%` }}
          >
            {tick.year}
          </span>
        ))}
      </div>
      <ul className="gantt__rows">
        {gantt.rows.map((r, i) => {
          const bar = barGeometry(r, gantt.scale)
          return (
            <li key={r.label}>
              <button
                aria-pressed={i === selected}
                className="grow"
                type="button"
                onClick={() => setSelected(i)}
              >
                <b className="grow__label">{r.label}</b>
                <span className="grow__track">
                  <span
                    className="grow__bar"
                    style={{ left: `${bar.left}%`, width: `${grown ? bar.width : 0}%` }}
                  >
                    <span className="grow__text">{r.barText}</span>
                  </span>
                  {today !== null ? (
                    <span className="grow__now" style={{ left: `${today}%` }} title="Today" />
                  ) : null}
                </span>
              </button>
            </li>
          )
        })}
      </ul>
      <div className="gantt__out">
        <h3>{row.label}</h3>
        {row.scope ? <p className="small">{row.scope}</p> : null}
        {row.points.length > 0 ? (
          <ul className="tick">
            {row.points.map((text) => (
              <li key={text}>{text}</li>
            ))}
          </ul>
        ) : null}
      </div>
    </div>
  )
}
