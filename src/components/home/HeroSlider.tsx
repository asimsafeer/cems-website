'use client'

import { type ReactNode, useCallback, useRef, useState } from 'react'

import { LiveRegion } from '@/components/ui/LiveRegion'
import { useAutoplay } from '@/lib/useAutoplay'

export type HeroSlide = {
  id: string
  /** The picture, already rendered on the server (first one with priority). */
  node: ReactNode
  title: string
  caption: string
}

type Props = {
  slides: HeroSlide[]
  /** The text block (eyebrow, heading, lead, buttons), rendered on the server. */
  children: ReactNode
  intervalMs?: number
}

/**
 * The Home hero: full-bleed pictures that crossfade. Autoplay is safe (see useAutoplay), there is a
 * visible pause button, and a slide change is announced only when the visitor makes it.
 * With one slide there are no controls; with none, the text sits on the plain dark band.
 */
export function HeroSlider({ slides, children, intervalMs = 6000 }: Props) {
  const rootRef = useRef<HTMLElement>(null)
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const [announcement, setAnnouncement] = useState('')
  const count = slides.length

  const show = useCallback(
    (next: number, byVisitor: boolean) => {
      if (count === 0) return
      const wrapped = ((next % count) + count) % count
      setIndex(wrapped)
      if (byVisitor) {
        const slide = slides[wrapped]
        setAnnouncement(slide ? `Slide ${wrapped + 1} of ${count}: ${slide.title}` : '')
      }
    },
    [count, slides],
  )

  const { running, handlers } = useAutoplay({
    ref: rootRef,
    intervalMs,
    paused,
    onTick: () => setIndex((i) => (count > 0 ? (i + 1) % count : 0)),
  })

  const current = slides[index] ?? slides[0]

  return (
    <header
      ref={rootRef}
      className="hero"
      data-running={running ? 'true' : 'false'}
      {...(count > 1 ? handlers : {})}
    >
      {count > 0 ? (
        <div className="hero__slides">
          {slides.map((slide, i) => (
            <div
              key={slide.id}
              aria-hidden={i === index ? undefined : true}
              className="hero__slide"
              data-active={i === index ? 'true' : 'false'}
            >
              {slide.node}
            </div>
          ))}
        </div>
      ) : null}
      <div className="hero__scrim" aria-hidden="true" />
      <div className="wrap hero__body">{children}</div>

      {current ? (
        <div className="wrap hero__bar">
          <p className="hero__caption">
            <b>{current.title}</b>
            {current.caption ? <span> · {current.caption}</span> : null}
          </p>
          {count > 1 ? (
            <div className="hero__controls">
              <button
                aria-label="Previous slide"
                className="icon-btn"
                type="button"
                onClick={() => show(index - 1, true)}
              >
                <span aria-hidden="true">←</span>
              </button>
              <div aria-label="Choose a slide" className="hero__dots" role="group">
                {slides.map((slide, i) => (
                  <button
                    key={slide.id}
                    aria-label={`Slide ${i + 1} of ${count}: ${slide.title}`}
                    aria-pressed={i === index}
                    className="hero__dot"
                    type="button"
                    onClick={() => show(i, true)}
                  />
                ))}
              </div>
              <button
                aria-label="Next slide"
                className="icon-btn"
                type="button"
                onClick={() => show(index + 1, true)}
              >
                <span aria-hidden="true">→</span>
              </button>
              <button
                aria-label={paused ? 'Play slideshow' : 'Pause slideshow'}
                aria-pressed={paused}
                className="icon-btn hero__pause"
                type="button"
                onClick={() => setPaused((p) => !p)}
              >
                <span aria-hidden="true">{paused ? '▶' : '❚❚'}</span>
              </button>
            </div>
          ) : null}
        </div>
      ) : null}
      <LiveRegion message={announcement} />
    </header>
  )
}
