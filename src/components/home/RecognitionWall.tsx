'use client'

import { useMemo, useState } from 'react'

import { Lightbox, type LightboxItem } from '@/components/ui/Lightbox'
import { Media } from '@/components/ui/Media'
import type { RecognitionView } from '@/lib/pages/home'

type Props = {
  issuers: { key: string; label: string; count: number }[]
  items: RecognitionView[]
  /** Accessible name for the group of certificates. */
  label: string
  emptyMessage?: string
}

const ALL = 'all'

/**
 * Certificates and awards, filterable by who issued them. Each card is a button (no heading inside:
 * the title is in its accessible name). The lightbox walks the filtered list only and hands focus
 * back to the card that opened it.
 */
export function RecognitionWall({
  issuers,
  items,
  label,
  emptyMessage = 'No certificates to show.',
}: Props) {
  const [filter, setFilter] = useState<string>(ALL)
  const [open, setOpen] = useState<number | null>(null)

  const shown = useMemo(
    () => (filter === ALL ? items : items.filter((item) => item.issuerKey === filter)),
    [filter, items],
  )
  const slides: LightboxItem[] = useMemo(
    () =>
      shown.map((item) => ({
        src: item.image.url,
        width: item.image.width,
        height: item.image.height,
        alt: item.image.alt,
        title: item.title,
        caption: [`${item.issuerLabel} · ${item.period}`, item.description]
          .filter(Boolean)
          .join('. '),
      })),
    [shown],
  )

  if (items.length === 0) return <p className="empty">{emptyMessage}</p>

  return (
    <>
      {issuers.length > 1 ? (
        <div aria-label="Filter by issuer" className="chips" role="group">
          <button
            aria-pressed={filter === ALL}
            className="chip"
            type="button"
            onClick={() => setFilter(ALL)}
          >
            All <b>{items.length}</b>
          </button>
          {issuers.map((issuer) => (
            <button
              key={issuer.key}
              aria-pressed={filter === issuer.key}
              className="chip"
              type="button"
              onClick={() => setFilter(issuer.key)}
            >
              {issuer.label} <b>{issuer.count}</b>
            </button>
          ))}
        </div>
      ) : null}
      <ul aria-label={label} className="rwall">
        {shown.map((item, index) => (
          <li key={item.id}>
            <button
              aria-label={`${item.title}. ${item.issuerLabel}, ${item.period}. Open the certificate`}
              aria-haspopup="dialog"
              className="rcard"
              type="button"
              onClick={() => setOpen(index)}
            >
              <span className="rcard__photo">
                <Media
                  decorative
                  media={item.image}
                  sizes="(min-width: 900px) 360px, (min-width: 600px) 45vw, 90vw"
                />
              </span>
              <span className="rcard__body">
                <span className="rcard__issuer">{item.issuerLabel}</span>
                <span className="rcard__title">{item.title}</span>
                <span className="rcard__period">{item.period}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
      <Lightbox
        items={slides}
        openIndex={open}
        title={label}
        onClose={() => setOpen(null)}
        onIndexChange={setOpen}
      />
    </>
  )
}
