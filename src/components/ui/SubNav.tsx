'use client'

import { useEffect, useRef, useState } from 'react'

export type SubNavItem = { id: string; label: string }

/**
 * Pill row of in-page anchors with scroll-spy. The active pill gets aria-current="true" and is
 * centred in the row. Items whose section is missing from the page are dropped.
 */
export function SubNav({ items, label }: { items: SubNavItem[]; label: string }) {
  const [active, setActive] = useState<string | undefined>(items[0]?.id)
  const rowRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const targets = items
      .map((item) => document.getElementById(item.id))
      .filter((el): el is HTMLElement => el !== null)
    if (targets.length === 0 || typeof IntersectionObserver === 'undefined') return

    const observer = new IntersectionObserver(
      (entries) => {
        const hit = entries.find((entry) => entry.isIntersecting)
        if (hit) {
          setActive(hit.target.id)
          return
        }
        // The section that was current scrolled out and no other took over (back at the top).
        setActive((current) => (entries.some((e) => e.target.id === current) ? undefined : current))
      },
      { rootMargin: '-45% 0px -50% 0px' },
    )
    targets.forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [items])

  useEffect(() => {
    const row = rowRef.current
    const pill = row?.querySelector<HTMLElement>('[aria-current="true"]')
    if (!row || !pill) return
    row.scrollTo({
      left: pill.offsetLeft - (row.clientWidth - pill.clientWidth) / 2,
      behavior: 'smooth',
    })
  }, [active])

  if (items.length === 0) return null

  return (
    <nav aria-label={label} className="subnav">
      <div ref={rowRef} className="subnav__in">
        {items.map((item) => (
          <a
            key={item.id}
            aria-current={item.id === active ? 'true' : undefined}
            className="subnav__link"
            href={`#${item.id}`}
          >
            {item.label}
          </a>
        ))}
      </div>
    </nav>
  )
}
