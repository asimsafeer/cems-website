'use client'

import { useEffect, useRef, useState } from 'react'

import { percentOf } from '@/lib/numbers'
import type { FlagBar } from '@/lib/pages/business'
import { useReducedMotion } from '@/lib/useMotion'

/** A value as the chart shows it: `decimals` places, thousands separators, never NaN. */
export function formatBarValue(value: number, decimals: number): string {
  const safe = Number.isFinite(value) ? value : 0
  return safe.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })
}

/**
 * Bar chart of buttons: pressing a bar shows its note (`aria-pressed`). Width is value / largest
 * value; with every value 0 the bars are empty, not NaN. The bars grow once when scrolled into view
 * (never under reduced motion).
 */
export function FlagBars({
  bars,
  unit,
  decimals,
  heading,
  hint,
}: {
  bars: FlagBar[]
  unit: string
  decimals: number
  heading: string
  hint: string
}) {
  const [selected, setSelected] = useState<number | null>(null)
  const [grown, setGrown] = useState(true)
  const rootRef = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()

  useEffect(() => {
    const el = rootRef.current
    if (!el || reduced || typeof IntersectionObserver === 'undefined') return
    if (el.getBoundingClientRect().top < window.innerHeight) return // already on screen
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

  if (bars.length === 0) return null
  const max = Math.max(0, ...bars.map((bar) => (Number.isFinite(bar.value) ? bar.value : 0)))
  const current = selected === null ? null : bars[selected]

  return (
    <div ref={rootRef} className="flagbars">
      {heading ? <h4>{heading}</h4> : null}
      {hint ? <p className="flagbars__hint">{hint}</p> : null}
      <ul className="flagbars__list">
        {bars.map((bar, i) => (
          <li key={bar.label}>
            <button
              aria-pressed={selected === i}
              className="flagbar"
              type="button"
              onClick={() => setSelected((now) => (now === i ? null : i))}
            >
              <span className="flagbar__label">{bar.label}</span>
              <span aria-hidden="true" className="flagbar__track">
                <span
                  className="flagbar__fill"
                  style={{ width: `${grown ? percentOf(bar.value, max) : 0}%` }}
                />
              </span>
              <span className="flagbar__value">
                {formatBarValue(bar.value, decimals)}
                {unit}
              </span>
            </button>
          </li>
        ))}
      </ul>
      {current?.note ? <p className="flagbars__note">{current.note}</p> : null}
    </div>
  )
}
