'use client'

import { type KeyboardEvent, type PointerEvent, useRef, useState } from 'react'

import { Media } from '@/components/ui/Media'
import type { MediaView } from '@/lib/pages/shared'

/** The index after a step, wrapping at both ends. Zero photos stay at 0. */
export const stepPhoto = (index: number, count: number, direction: 1 | -1): number =>
  count <= 0 ? 0 : (index + direction + count) % count

/**
 * One photo at a time with previous and next, an "n of m" counter, arrow keys and swipe. The frame
 * has a fixed shape, so changing photo never moves the page. Changes are not announced.
 */
export function PhotoCarousel({
  photos,
  label,
  sizes,
}: {
  photos: MediaView[]
  label: string
  sizes: string
}) {
  const [index, setIndex] = useState(0)
  const startX = useRef<number | null>(null)
  const count = photos.length
  if (count === 0) return null
  const at = Math.min(index, count - 1)

  const go = (direction: 1 | -1) => setIndex(stepPhoto(at, count, direction))
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'ArrowRight') {
      event.preventDefault()
      go(1)
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault()
      go(-1)
    }
  }
  const onPointerUp = (event: PointerEvent) => {
    if (startX.current === null) return
    const dx = event.clientX - startX.current
    startX.current = null
    if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1)
  }

  return (
    <div aria-label={label} aria-roledescription="carousel" className="pcar" role="group">
      {/* eslint-disable-next-line jsx-a11y/no-static-element-interactions -- arrow keys and swipe move the photo; the frame is focusable for the keys */}
      <div
        className="pcar__frame"
        // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- keyboard focus is needed for the arrow keys
        tabIndex={0}
        onKeyDown={onKeyDown}
        onPointerDown={(event) => {
          startX.current = event.clientX
        }}
        onPointerUp={onPointerUp}
      >
        {photos.map((photo, i) => (
          <div
            key={photo.url}
            aria-label={`${i + 1} of ${count}`}
            aria-roledescription="slide"
            className="pcar__slide"
            hidden={i !== at}
            role="group"
          >
            <Media media={photo} sizes={sizes} />
          </div>
        ))}
      </div>
      {count > 1 ? (
        <div className="pcar__bar">
          <button
            aria-label="Previous photo"
            className="icon-btn"
            type="button"
            onClick={() => go(-1)}
          >
            <span aria-hidden="true">←</span>
          </button>
          <span className="pcar__count">
            {at + 1} of {count}
          </span>
          <button aria-label="Next photo" className="icon-btn" type="button" onClick={() => go(1)}>
            <span aria-hidden="true">→</span>
          </button>
        </div>
      ) : null}
    </div>
  )
}
