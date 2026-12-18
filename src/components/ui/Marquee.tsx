'use client'

import Image from 'next/image'
import { useRef, useState } from 'react'

import { useOnScreen } from '@/lib/useMotion'

export type MarqueeItem = {
  /** Stable key when two items could share a label. */
  id?: string
  label: string
  src?: string
  width?: number
  height?: number
  /** Wide artwork (a long logotype) gets a wider tile. */
  wide?: boolean
}

type Props = {
  items: MarqueeItem[]
  label: string
  emptyMessage?: string
}

/** Fewer logos than this do not make a marquee: they sit still in a wrapped grid. */
export const MIN_ANIMATED = 6

/** One row of tiles repeated until it is wider than a large screen, so the loop has no gap. */
const MIN_TILES_PER_SET = 14

/** Split into two rows whose item counts differ by at most one. */
export function splitRows<T>(items: T[]): [T[], T[]] {
  const half = Math.ceil(items.length / 2)
  return [items.slice(0, half), items.slice(half)]
}

/** How many times a row must be repeated inside one set to fill the width. */
export function repeatsFor(rowLength: number): number {
  return rowLength <= 0 ? 0 : Math.max(1, Math.ceil(MIN_TILES_PER_SET / rowLength))
}

const keyOf = (item: MarqueeItem, index: number) => item.id ?? `${item.label}-${index}`

function Tile({ item }: { item: MarqueeItem }) {
  return (
    <span className="marquee__item" data-wide={item.wide ? 'true' : 'false'}>
      {item.src ? (
        <Image
          alt={item.label}
          height={item.height ?? 56}
          src={item.src}
          width={item.width ?? 160}
        />
      ) : (
        <span>{item.label}</span>
      )}
    </span>
  )
}

/**
 * Two slow, opposite-direction rows. The second copy of each row (and any filler copies that make a
 * short row wide enough) is aria-hidden, text-only tiles included, so assistive tech reads each
 * name once. A pause button stops it, it pauses off-screen, and with reduced motion it shows one
 * static, wrapped set instead. With fewer than six items it is a plain wrapped grid.
 */
export function Marquee({ items, label, emptyMessage = 'Nothing to show yet.' }: Props) {
  const rootRef = useRef<HTMLDivElement>(null)
  const onScreen = useOnScreen(rootRef, 0)
  const [paused, setPaused] = useState(false)

  if (items.length === 0) return <p className="empty">{emptyMessage}</p>

  if (items.length < MIN_ANIMATED) {
    return (
      <ul aria-label={label} className="marquee-static">
        {items.map((item, index) => (
          <li key={keyOf(item, index)}>
            <Tile item={item} />
          </li>
        ))}
      </ul>
    )
  }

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
      {rows.map((row, rowIndex) => {
        const fillers = repeatsFor(row.length) - 1
        const set = (
          <>
            {row.map((item, index) => (
              <Tile key={keyOf(item, index)} item={item} />
            ))}
            {Array.from({ length: fillers }, (_, pass) => (
              <span key={`fill-${pass}`} aria-hidden="true" className="marquee__fill">
                {row.map((item, index) => (
                  <Tile key={keyOf(item, index)} item={item} />
                ))}
              </span>
            ))}
          </>
        )
        return (
          <div
            key={rowIndex}
            className="marquee__row"
            data-reverse={rowIndex % 2 === 1 ? 'true' : 'false'}
            style={{ ['--marquee-duration' as string]: rowIndex % 2 === 0 ? '45s' : '53s' }}
          >
            <div className="marquee__lane">
              <div className="marquee__set">{set}</div>
              <div aria-hidden="true" className="marquee__set">
                {set}
              </div>
            </div>
          </div>
        )
      })}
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
