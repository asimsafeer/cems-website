'use client'

import { useEffect, useRef, useState } from 'react'

import { LiveRegion } from '@/components/ui/LiveRegion'
import { Band } from '@/components/ui/primitives'
import type { MilestoneItem } from '@/lib/pages/business'
import type { SectionView } from '@/lib/pages/shared'
import { useAutoplay } from '@/lib/useAutoplay'

import { Head } from './Head'

const MOVE_MS = 900

/**
 * "From one contract to all three": a road with a stop for each milestone and a bus that drives to
 * the chosen one (a CSS transition; the wheels turn only while it moves). Previous and next
 * buttons disable at the ends. Autoplay (2.4 s) has a visible pause button, waits while the
 * visitor hovers or focuses it, stays off under reduced motion, and never announces by itself.
 */
export function Road({ road }: { road: { section: SectionView; stops: MilestoneItem[] } }) {
  const rootRef = useRef<HTMLDivElement>(null)
  const [index, setIndex] = useState(0)
  const [moving, setMoving] = useState(false)
  const [paused, setPaused] = useState(false)
  const [announcement, setAnnouncement] = useState('')
  const timer = useRef<number | undefined>(undefined)
  const count = road.stops.length

  const go = (next: number, byUser: boolean) => {
    if (count === 0) return
    const target = Math.min(Math.max(next, 0), count - 1)
    if (target !== index) {
      setIndex(target)
      setMoving(true)
      window.clearTimeout(timer.current)
      timer.current = window.setTimeout(() => setMoving(false), MOVE_MS)
    }
    if (byUser) {
      const stop = road.stops[target]
      if (stop) setAnnouncement(`${stop.year}: ${stop.title}`)
    }
  }
  useEffect(() => () => window.clearTimeout(timer.current), [])

  const { handlers, reducedMotion } = useAutoplay({
    ref: rootRef,
    intervalMs: 2400,
    paused,
    onTick: () => go(index >= count - 1 ? 0 : index + 1, false),
  })

  if (count === 0) return null
  const stop = road.stops[index]
  if (!stop) return null
  const held = stop.held
  const position = count > 1 ? (index / (count - 1)) * 100 : 0

  return (
    <Band aria-labelledby="journey-h" id="journey" tone="grey">
      <Head id="journey-h" section={road.section} />
      <div ref={rootRef} className="road" {...handlers}>
        <div className="road__lane">
          <div aria-hidden="true" className="road__line" />
          <ol className="road__stops">
            {road.stops.map((s, i) => (
              <li
                key={s.id}
                data-side={i % 2 === 0 ? 'above' : 'below'}
                style={{ left: `${count > 1 ? (i / (count - 1)) * 100 : 0}%` }}
              >
                <button
                  aria-current={i === index ? 'step' : undefined}
                  className="road__stop"
                  type="button"
                  onClick={() => go(i, true)}
                >
                  <span className="road__year">{s.year}</span>
                  <span className="road__title">{s.title}</span>
                </button>
              </li>
            ))}
          </ol>
          <div
            aria-hidden="true"
            className="road__bus"
            data-moving={moving ? 'true' : 'false'}
            style={{ left: `${position}%` }}
          >
            <span className="road__wheel" />
            <span className="road__wheel" />
          </div>
        </div>
        <div className="road__card">
          <div className="road__controls">
            <button
              aria-label="Previous stop"
              className="icon-btn"
              disabled={index === 0}
              type="button"
              onClick={() => go(index - 1, true)}
            >
              <span aria-hidden="true">←</span>
            </button>
            <button
              aria-label="Next stop"
              className="icon-btn"
              disabled={index >= count - 1}
              type="button"
              onClick={() => go(index + 1, true)}
            >
              <span aria-hidden="true">→</span>
            </button>
            {!reducedMotion && count > 1 ? (
              <button
                aria-label={paused ? 'Play the journey' : 'Pause the journey'}
                aria-pressed={paused}
                className="icon-btn"
                type="button"
                onClick={() => setPaused((p) => !p)}
              >
                <span aria-hidden="true">{paused ? '▶' : '❚❚'}</span>
              </button>
            ) : null}
          </div>
          <div className="road__text">
            <span className="eyebrow">{stop.year}</span>
            <h3>{stop.title}</h3>
            <p>{stop.text}</p>
            {held !== null ? (
              <p className="road__held">
                <span aria-hidden="true" className="road__cogs">
                  {Array.from({ length: Math.max(3, held) }, (_, i) => (
                    <i key={i} data-on={i < held ? 'true' : 'false'} />
                  ))}
                </span>
                {held} of 3 contracts
              </p>
            ) : null}
          </div>
        </div>
      </div>
      <LiveRegion message={announcement} />
    </Band>
  )
}
