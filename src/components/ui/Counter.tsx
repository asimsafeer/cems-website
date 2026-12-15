'use client'

import { useEffect, useRef } from 'react'

import { formatCounter, parseCounter } from '@/lib/numbers'
import { useReducedMotion } from '@/lib/useMotion'

type Props = {
  value: string | number
  durationMs?: number
}

/**
 * Shows the final value in the server HTML, so no-JS and reduced-motion visitors see the real
 * number. With JS and motion allowed it counts up once, when half of it is on screen.
 * Non-numeric input is shown as written; nothing is ever NaN.
 */
export function Counter({ value, durationMs = 1400 }: Props) {
  const parsed = parseCounter(value)
  const visibleRef = useRef<HTMLSpanElement>(null)
  const reduced = useReducedMotion()
  const ran = useRef(false)

  useEffect(() => {
    const el = visibleRef.current
    if (!el || reduced || parsed.value === null || ran.current) return
    if (typeof IntersectionObserver === 'undefined') return

    const target = parsed.value
    let frame = 0
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting || ran.current) return
        ran.current = true
        observer.disconnect()
        const start = performance.now()
        const step = (now: number) => {
          const t = Math.min(1, (now - start) / durationMs)
          const eased = 1 - (1 - t) ** 3
          el.textContent = formatCounter(parsed, target * eased)
          if (t < 1) frame = requestAnimationFrame(step)
          else el.textContent = parsed.text
        }
        frame = requestAnimationFrame(step)
      },
      { threshold: 0.5 },
    )
    observer.observe(el)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
    }
    // `parsed` is derived from `value`; depend on the primitive.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduced, value, durationMs])

  return (
    <>
      <span ref={visibleRef} aria-hidden="true">
        {parsed.text}
      </span>
      <span className="sr-only">{parsed.text}</span>
    </>
  )
}
