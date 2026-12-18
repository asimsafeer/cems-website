'use client'

import { useEffect, useRef, useState } from 'react'

import {
  TIME_LIMITS,
  barPercent,
  countLine,
  filterByLimit,
  formatDuration,
  maxKm,
} from '@/lib/hotel-distances'
import type { DistanceView } from '@/lib/pages/hotel'
import { useReducedMotion } from '@/lib/useMotion'

import { HOTEL_LABELS as L, fill } from './labels'

type Props = { heading: string; intro: string; note: string; source: string; rows: DistanceView[] }

/**
 * Distance bars (km over the longest) and drive-time chips. A chip HIDES the places beyond its
 * limit and a visible count says how many are shown; with none left, a message and a way back.
 */
export function Distances({ heading, intro, note, source, rows }: Props) {
  const [limit, setLimit] = useState<number | null>(null)
  const longest = maxKm(rows)
  const shown = filterByLimit(rows, limit)

  // The bars grow once when the list scrolls into view. Without motion or script they are simply full.
  const ref = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()
  const [grown, setGrown] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return
        setGrown(true)
        observer.disconnect()
      },
      { threshold: 0.2 },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])
  const filled = reduced || grown

  return (
    <div className="dist">
      <div>
        {heading ? <h3>{heading}</h3> : null}
        {intro ? <p>{intro}</p> : null}
        <div aria-label={L.driveTime} className="tchips" role="group">
          {TIME_LIMITS.map((value) => (
            <button
              key={String(value)}
              aria-pressed={limit === value}
              type="button"
              onClick={() => setLimit(value)}
            >
              {L.timeChips[value === null ? 'any' : String(value)]}
            </button>
          ))}
        </div>
      </div>
      <div ref={ref}>
        <p className="dcount" role="status">
          {countLine(shown.length, rows.length, L.showingPlaces)}
        </p>
        {shown.length === 0 ? (
          <div className="empty">
            <p>{L.noPlaces}</p>
            <button className="link-btn" type="button" onClick={() => setLimit(null)}>
              {L.showAll}
            </button>
          </div>
        ) : (
          <ul className="drows">
            {shown.map((row) => (
              <li key={row.key} className="drow">
                <b>{row.place}</b>
                <span aria-hidden="true" className="tr">
                  <i style={{ width: filled ? `${barPercent(row.km, longest)}%` : 0 }} />
                </span>
                <small>
                  {row.km} km · {formatDuration(row.minutes)}
                </small>
              </li>
            ))}
          </ul>
        )}
        {note ? <p className="dnote">{note}</p> : null}
        {source ? <p className="dnote">{fill(L.distanceSource, { source })}</p> : null}
      </div>
    </div>
  )
}
