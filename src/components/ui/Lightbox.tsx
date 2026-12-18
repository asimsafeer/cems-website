'use client'

import Image from 'next/image'
import { useCallback, useEffect, useState } from 'react'

import { Dialog } from './Dialog'

export type LightboxItem = {
  src: string
  width: number
  height: number
  alt: string
  /** Shown as the dialog heading for this image. Falls back to the lightbox `title`. */
  title?: string
  caption?: string
}

type Props = {
  items: LightboxItem[]
  /** Index to show, or null when closed. */
  openIndex: number | null
  onClose: () => void
  /** Called with the new index when the visitor moves to another image. */
  onIndexChange?: (index: number) => void
  title?: string
  /** Show "n of N" under the caption. Turn off when the caption already says it. */
  showCounter?: boolean
}

/**
 * Image viewer on the native dialog. It walks `items` only, so passing a filtered list keeps
 * the arrows inside that list; the parent can map `onIndexChange` back to its own record.
 */
export function Lightbox({
  items,
  openIndex,
  onClose,
  onIndexChange,
  title = 'Image viewer',
  showCounter = true,
}: Props) {
  const [index, setIndex] = useState(openIndex ?? 0)
  const [lastOpen, setLastOpen] = useState(openIndex)
  if (openIndex !== lastOpen) {
    setLastOpen(openIndex)
    if (openIndex !== null) setIndex(openIndex)
  }

  const count = items.length
  // The list can shrink while open (a filter changed behind it): stay on a real image.
  const current = Math.min(index, Math.max(count - 1, 0))
  const go = useCallback(
    (delta: number) => {
      const next = Math.min(Math.max(current + delta, 0), count - 1)
      if (next === current) return
      setIndex(next)
      onIndexChange?.(next)
    },
    [count, current, onIndexChange],
  )

  useEffect(() => {
    if (openIndex === null) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'ArrowLeft') go(-1)
      if (event.key === 'ArrowRight') go(1)
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [openIndex, go])

  const item = items[current]

  return (
    <Dialog
      className="lightbox"
      open={openIndex !== null}
      title={item?.title ?? title}
      onClose={onClose}
    >
      {item ? (
        <div className="lightbox__stage">
          <button
            aria-label="Previous image"
            className="icon-btn"
            disabled={current === 0}
            type="button"
            onClick={() => go(-1)}
          >
            <span aria-hidden="true">←</span>
          </button>
          <figure className="lightbox__figure">
            <Image
              alt={item.alt}
              height={item.height}
              sizes="(min-width: 1100px) 1000px, 90vw"
              src={item.src}
              width={item.width}
            />
            {item.caption ? (
              <figcaption className="lightbox__caption">{item.caption}</figcaption>
            ) : null}
            {showCounter ? (
              <p aria-live="polite" className="lightbox__caption">
                {count > 1 ? `${current + 1} of ${count}` : null}
              </p>
            ) : null}
          </figure>
          <button
            aria-label="Next image"
            className="icon-btn"
            disabled={current >= count - 1}
            type="button"
            onClick={() => go(1)}
          >
            <span aria-hidden="true">→</span>
          </button>
        </div>
      ) : (
        <p className="empty">No images to show.</p>
      )}
    </Dialog>
  )
}
