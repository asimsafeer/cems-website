'use client'

import { useEffect, useRef } from 'react'

/**
 * Polite status region. The text is written to the DOM after the component commits, so the first
 * render is empty and screen readers announce only real changes, once.
 */
export function LiveRegion({ message }: { message: string }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (ref.current) ref.current.textContent = message
  }, [message])
  return <div ref={ref} aria-atomic="true" aria-live="polite" className="sr-only" role="status" />
}
