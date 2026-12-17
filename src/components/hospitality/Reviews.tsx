'use client'

import { useRef, useState } from 'react'

import { Media } from '@/components/ui/Media'
import { Band } from '@/components/ui/primitives'
import { useAutoplay } from '@/lib/useAutoplay'
import type { HotelPageData } from '@/lib/pages/hotel'

import { HOTEL_LABELS as L, fill } from './labels'

const INTERVAL_MS = 7000

/**
 * Guest reviews (only ones with recorded consent reach this component). With several, they advance
 * every 7 seconds while visible, never on hover or keyboard focus, never under reduced motion, with
 * a visible pause button and dots. Changes are never announced. One review shows no controls.
 */
export function Reviews({ data }: { data: NonNullable<HotelPageData['reviews']> }) {
  const { section, items, image } = data
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const count = items.length
  const current = items[Math.min(index, count - 1)]

  const { reducedMotion, handlers } = useAutoplay({
    ref,
    intervalMs: INTERVAL_MS,
    paused: paused || count < 2,
    onTick: () => setIndex((i) => (i + 1) % count),
  })

  if (!current) return null
  return (
    <Band aria-labelledby="reviews-h" id="reviews">
      <div className="rev">
        {image ? (
          <figure>
            <Media media={image} sizes="(min-width: 900px) 40vw, 90vw" />
          </figure>
        ) : null}
        <div ref={ref} aria-label={L.reviewsRegion} role="region" {...handlers}>
          {section.eyebrow ? <span className="eyebrow">{section.eyebrow}</span> : null}
          <h2 id="reviews-h">{section.heading}</h2>
          <div className="qbox">
            <span aria-hidden="true" className="mark">
              “
            </span>
            <blockquote key={current.id}>{current.quote}</blockquote>
            <div className="qwho">
              {current.name}
              <span>{current.meta || L.guestAt}</span>
            </div>
          </div>
          {count > 1 ? (
            <div className="qctl">
              <div aria-label={L.chooseReview} className="qdots" role="group">
                {items.map((item, i) => (
                  <button
                    key={item.id}
                    aria-current={i === index}
                    aria-label={fill(L.reviewBy, { name: item.name })}
                    type="button"
                    onClick={() => setIndex(i)}
                  />
                ))}
              </div>
              {!reducedMotion ? (
                <button
                  aria-label={paused ? L.playReviews : L.pauseReviews}
                  aria-pressed={paused}
                  className="icon-btn"
                  type="button"
                  onClick={() => setPaused((p) => !p)}
                >
                  <span aria-hidden="true">{paused ? '▶' : '❚❚'}</span>
                </button>
              ) : null}
            </div>
          ) : null}
        </div>
      </div>
    </Band>
  )
}
