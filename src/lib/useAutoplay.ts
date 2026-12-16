'use client'

import { useEffect, useRef, useState } from 'react'

import { useOnScreen, usePageVisible, useReducedMotion } from './useMotion'

type Options = {
  /** The element whose visibility, hover and focus decide whether the timer runs. */
  ref: React.RefObject<Element | null>
  intervalMs: number
  /** Called on every tick while running. */
  onTick: () => void
  /** True once the visitor pressed pause. */
  paused: boolean
}

/**
 * Autoplay that is safe by default (WCAG 2.2.2): it never starts under reduced motion, stops when
 * the element is off screen or the tab is hidden, and waits while the pointer is over the element
 * or keyboard focus is inside it. It resumes by itself when those end; only the visitor's own
 * pause is permanent. The hook only reports `running` and drives the timer; the caller draws.
 */
export function useAutoplay({ ref, intervalMs, onTick, paused }: Options) {
  const reduced = useReducedMotion()
  const onScreen = useOnScreen(ref, 0.25)
  const pageVisible = usePageVisible()
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)

  const running = !paused && !reduced && onScreen && pageVisible && !hovered && !focused

  const tick = useRef(onTick)
  useEffect(() => {
    tick.current = onTick
  })

  useEffect(() => {
    if (!running) return
    const id = window.setInterval(() => tick.current(), intervalMs)
    return () => window.clearInterval(id)
  }, [running, intervalMs])

  /** Spread these on the element that `ref` points to. */
  const handlers = {
    onPointerEnter: (event: React.PointerEvent) => {
      // A finger is not a hover: a tap must not freeze the timer.
      if (event.pointerType === 'mouse' || event.pointerType === 'pen') setHovered(true)
    },
    onPointerLeave: () => setHovered(false),
    onFocus: (event: React.FocusEvent) => {
      // Only keyboard focus pauses; a mouse click that happens to focus a button does not.
      if (event.target.matches(':focus-visible')) setFocused(true)
    },
    onBlur: (event: React.FocusEvent) => {
      if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setFocused(false)
    },
  }

  return { running, reducedMotion: reduced, handlers }
}
