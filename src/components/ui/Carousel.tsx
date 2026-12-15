'use client'

import { type KeyboardEvent, type ReactNode, useCallback, useEffect, useRef, useState } from 'react'

import { useOnScreen, usePageVisible, useReducedMotion } from '@/lib/useMotion'

type Props = {
  slides: ReactNode[]
  label: string
  /** Milliseconds between automatic slides. Omit for no autoplay. */
  autoplayMs?: number
  emptyMessage?: string
}

const EDGE = 2 // pixels of tolerance when deciding the track is at its start or end

/**
 * Scroll-snap carousel. Autoplay is opt-in, has a visible pause/play control, pauses off-screen,
 * on hover and focus and while the tab is hidden, and never starts under reduced motion.
 * Slide changes are not announced; people move through it themselves.
 */
export function Carousel({
  slides,
  label,
  autoplayMs,
  emptyMessage = 'Nothing to show yet.',
}: Props) {
  const trackRef = useRef<HTMLDivElement>(null)
  const rootRef = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()
  const onScreen = useOnScreen(rootRef, 0.2)
  const tabVisible = usePageVisible()

  const [edges, setEdges] = useState({ atStart: true, atEnd: false })
  const [userPaused, setUserPaused] = useState(false)
  const [hover, setHover] = useState(false)
  const [focusWithin, setFocusWithin] = useState(false)

  const count = slides.length
  const behavior: ScrollBehavior = reduced ? 'auto' : 'smooth'

  const measure = useCallback(() => {
    const track = trackRef.current
    if (!track) return
    setEdges({
      atStart: track.scrollLeft <= EDGE,
      atEnd: track.scrollLeft + track.clientWidth >= track.scrollWidth - EDGE,
    })
  }, [])

  // Positions of each slide's left edge relative to the track's scroll origin.
  const slideStarts = useCallback((): number[] => {
    const track = trackRef.current
    if (!track) return []
    return (Array.from(track.children) as HTMLElement[]).map(
      (child) => child.offsetLeft - track.offsetLeft,
    )
  }, [])

  const next = useCallback(() => {
    const track = trackRef.current
    if (!track) return
    const target = slideStarts().find((start) => start > track.scrollLeft + EDGE)
    if (target !== undefined) track.scrollTo({ left: target, behavior })
    else track.scrollTo({ left: track.scrollWidth, behavior })
  }, [behavior, slideStarts])

  const prev = useCallback(() => {
    const track = trackRef.current
    if (!track) return
    const target = [...slideStarts()].reverse().find((start) => start < track.scrollLeft - EDGE)
    track.scrollTo({ left: target ?? 0, behavior })
  }, [behavior, slideStarts])

  useEffect(() => {
    const track = trackRef.current
    if (!track) return
    measure()
    track.addEventListener('scroll', measure, { passive: true })
    window.addEventListener('resize', measure)
    return () => {
      track.removeEventListener('scroll', measure)
      window.removeEventListener('resize', measure)
    }
  }, [count, measure])

  const autoplayAllowed = Boolean(autoplayMs) && count > 1 && !reduced
  const playing = autoplayAllowed && !userPaused && !hover && !focusWithin && onScreen && tabVisible

  useEffect(() => {
    if (!playing || !autoplayMs) return
    const timer = window.setInterval(() => {
      const track = trackRef.current
      if (!track) return
      if (track.scrollLeft + track.clientWidth >= track.scrollWidth - EDGE)
        track.scrollTo({ left: 0, behavior })
      else next()
    }, autoplayMs)
    return () => window.clearInterval(timer)
  }, [playing, autoplayMs, next, behavior])

  if (count === 0) return <p className="empty">{emptyMessage}</p>

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowRight') {
      event.preventDefault()
      next()
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault()
      prev()
    }
  }

  return (
    // eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- hover and focus listeners only pause autoplay; they add no behaviour a keyboard user lacks
    <div
      ref={rootRef}
      aria-label={label}
      aria-roledescription="carousel"
      className="carousel"
      role="region"
      onBlur={() => setFocusWithin(false)}
      onFocus={() => setFocusWithin(true)}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
    >
      {/* eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- arrow keys move slides on the focusable scroll region */}
      <div
        ref={trackRef}
        aria-label={`${label} slides`}
        className="carousel__track"
        role="group"
        // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- a scrollable region must be keyboard focusable (WCAG 2.1.1)
        tabIndex={0}
        onKeyDown={onKeyDown}
      >
        {slides.map((slide, i) => (
          <div
            key={i}
            aria-label={`${i + 1} of ${count}`}
            aria-roledescription="slide"
            className="carousel__slide"
            role="group"
          >
            {slide}
          </div>
        ))}
      </div>

      {count > 1 ? (
        <div className="carousel__controls">
          <button
            aria-label="Previous slide"
            className="icon-btn"
            disabled={edges.atStart}
            type="button"
            onClick={prev}
          >
            <span aria-hidden="true">←</span>
          </button>
          <button
            aria-label="Next slide"
            className="icon-btn"
            disabled={edges.atEnd}
            type="button"
            onClick={next}
          >
            <span aria-hidden="true">→</span>
          </button>
          <span className="carousel__spacer" />
          {Boolean(autoplayMs) ? (
            <button
              aria-label={userPaused ? 'Play automatic slides' : 'Pause automatic slides'}
              aria-pressed={userPaused}
              className="icon-btn carousel__autoplay"
              type="button"
              onClick={() => setUserPaused((paused) => !paused)}
            >
              <span aria-hidden="true">{userPaused ? '▶' : '❚❚'}</span>
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}
