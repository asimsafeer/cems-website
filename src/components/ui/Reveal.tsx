'use client'

import { type ElementType, type ReactNode, useEffect, useRef } from 'react'

import { useReducedMotion } from '@/lib/useMotion'

/**
 * Fades and lifts its content in once. The server HTML is fully visible: the hidden starting
 * state is applied by script only to elements that are below the fold and only when motion is allowed.
 */
export function Reveal({
  children,
  as: Tag = 'div',
  className,
}: {
  children: ReactNode
  as?: ElementType
  className?: string
}) {
  const ref = useRef<HTMLElement>(null)
  const reduced = useReducedMotion()

  useEffect(() => {
    const el = ref.current
    if (!el || reduced || typeof IntersectionObserver === 'undefined') return
    if (el.getBoundingClientRect().top < window.innerHeight) return // already on screen: leave it visible

    el.dataset.reveal = 'pending'
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return
        el.dataset.reveal = 'done'
        observer.disconnect()
      },
      { threshold: 0.15 },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [reduced])

  return (
    <Tag ref={ref} className={className}>
      {children}
    </Tag>
  )
}
