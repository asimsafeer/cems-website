'use client'

import Image from 'next/image'
import { useCallback, useEffect, useState } from 'react'

import { Dialog } from './Dialog'

export type LightboxItem = {
  src: string
  width: number
  height: number
  alt: string
  caption?: string
}

type Props = {
  items: LightboxItem[]
  /** Index to show, or null when closed. */
  openIndex: number | null
  onClose: () => void
  title?: string
}

export function Lightbox({ items, openIndex, onClose, title = 'Image viewer' }: Props) {
  const [index, setIndex] = useState(openIndex ?? 0)
  const [lastOpen, setLastOpen] = useState(openIndex)
  if (openIndex !== lastOpen) {
    setLastOpen(openIndex)
    if (openIndex !== null) setIndex(openIndex)
  }

  const count = items.length
  const go = useCallback(
    (delta: number) => setIndex((i) => Math.min(Math.max(i + delta, 0), count - 1)),
    [count],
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

  const item = items[index]

  return (
    <Dialog className="lightbox" open={openIndex !== null} title={title} onClose={onClose}>
      {item ? (
        <div className="lightbox__stage">
          <button
            aria-label="Previous image"
            className="icon-btn"
            disabled={index === 0}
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
            <p aria-live="polite" className="lightbox__caption">
              {count > 1 ? `${index + 1} of ${count}` : null}
            </p>
          </figure>
          <button
            aria-label="Next image"
            className="icon-btn"
            disabled={index >= count - 1}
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
