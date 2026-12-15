'use client'

import Image from 'next/image'
import { useRef, useState } from 'react'

import { useOnScreen } from '@/lib/useMotion'

export type MarqueeItem = { label: string; src?: string; width?: number; height?: number }

type Props = {
  items: MarqueeItem[]
  label: string
  emptyMessage?: string
}

/** Split into two rows whose item counts differ by at most one. */
export function splitRows<T>(items: T[]): [T[], T[]] {
  const half = Math.ceil(items.length / 2)
  return [items.slice(0, half), items.slice(half)]
}

function ItemView({ item }: { item: MarqueeItem }) {
  return (
    <span className="marquee__item">
      {item.src ? (
        <Image
          alt={item.label}
          height={item.height ?? 56}
          src={item.src}
          width={item.width ?? 160}
        />
      ) : (
        item.label
      )}
    </span>
  )
}

/**
 * Two slow, opposite-direction rows. The second copy of each row is aria-hidden (text-only items
 * included) so assistive tech reads each name once. A pause button stops it, it pauses off-screen,
 * and with reduced motion it shows one static, wrapped set instead.
 */
export function Marquee({ items, label, emptyMessage = 'Nothing to show yet.' }: Props) {
  const rootRef = useRef<HTMLDivElement>(null)
  const onScreen = useOnScreen(rootRef, 0)
  const [paused, setPaused] = useState(false)

  if (items.length === 0) return <p className="empty">{emptyMessage}</p>

  const rows = splitRows(items).filter((row) => row.length > 0)
  const stopped = paused || !onScreen

  return (
    <div
      ref={rootRef}
      aria-label={label}
      className="marquee"
      data-paused={stopped ? 'true' : 'false'}
      role="group"
    >
      {rows.map((row, rowIndex) => (
        <div
          key={rowIndex}
          className="marquee__row"
          data-reverse={rowIndex % 2 === 1 ? 'true' : 'false'}
          style={{ ['--marquee-duration' as string]: rowIndex % 2 === 0 ? '45s' : '53s' }}
        >
          <div className="marquee__lane">
            <div className="marquee__set">
              {row.map((item) => (
                <ItemView key={item.label} item={item} />
              ))}
            </div>
            <div aria-hidden="true" className="marquee__set">
              {row.map((item) => (
                <ItemView key={item.label} item={item} />
              ))}
            </div>
          </div>
        </div>
      ))}
      {/* Always in the HTML so nothing shifts after hydration; CSS hides it under reduced motion. */}
      <div className="marquee__controls">
        <button
          aria-label={paused ? 'Play scrolling logos' : 'Pause scrolling logos'}
          aria-pressed={paused}
          className="icon-btn"
          type="button"
          onClick={() => setPaused((p) => !p)}
        >
          <span aria-hidden="true">{paused ? '▶' : '❚❚'}</span>
        </button>
      </div>
    </div>
  )
}
