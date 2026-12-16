'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

import type { MilestoneView } from '@/lib/pages/about'

/**
 * The company journey: a horizontal snap track with previous and next buttons that disable at the
 * ends, and left/right arrow keys when the track itself has focus.
 */
export function Timeline({ items, label }: { items: MilestoneView[]; label: string }) {
  const trackRef = useRef<HTMLOListElement>(null)
  const [edges, setEdges] = useState({ start: true, end: true })

  const measure = useCallback(() => {
    const el = trackRef.current
    if (!el) return
    setEdges({
      start: el.scrollLeft <= 1,
      end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 1,
    })
  }, [])

  useEffect(() => {
    const el = trackRef.current
    if (!el) return
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    return () => observer.disconnect()
  }, [measure, items.length])

  const by = (direction: 1 | -1) => {
    const el = trackRef.current
    const card = el?.querySelector('li')
    if (!el || !card) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    el.scrollBy({ left: direction * card.offsetWidth, behavior: reduce ? 'auto' : 'smooth' })
  }

  if (items.length === 0) return <p className="empty">No milestones to show.</p>

  return (
    <div className="timeline">
      <div className="tnav">
        <button
          aria-label="Earlier milestones"
          className="icon-btn"
          disabled={edges.start}
          type="button"
          onClick={() => by(-1)}
        >
          <span aria-hidden="true">←</span>
        </button>
        <button
          aria-label="Later milestones"
          className="icon-btn"
          disabled={edges.end}
          type="button"
          onClick={() => by(1)}
        >
          <span aria-hidden="true">→</span>
        </button>
      </div>
      {/* The track scrolls, so it must be reachable and operable from the keyboard. */}
      {/* eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- arrow keys scroll the focused track */}
      <ol
        ref={trackRef}
        aria-label={label}
        className="track"
        // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- scrollable region: focusable so arrow keys can scroll it
        tabIndex={0}
        onKeyDown={(event) => {
          if (event.key === 'ArrowRight') {
            event.preventDefault()
            by(1)
          } else if (event.key === 'ArrowLeft') {
            event.preventDefault()
            by(-1)
          }
        }}
        onScroll={measure}
      >
        {items.map((item) => (
          <li key={item.id} className="ms" data-major={item.major ? 'true' : 'false'}>
            <span className="ms__year">{item.year}</span>
            <span aria-hidden="true" className="ms__dot" />
            <span className="ms__tag">{item.tag}</span>
            <h3>{item.title}</h3>
            <p>{item.text}</p>
          </li>
        ))}
      </ol>
    </div>
  )
}
