'use client'

import { useState } from 'react'

import { Media } from '@/components/ui/Media'
import type { SdgContributionView } from '@/lib/pages/about'

/**
 * Pick a Sustainable Development Goal to see how CEMS contributes and which business delivers it.
 * The tiles keep full contrast; the chosen one is marked with an outline.
 */
export function SdgSelector({
  contributions,
  initial,
}: {
  contributions: SdgContributionView[]
  initial: number | null
}) {
  const first = contributions.find((c) => c.sdg.number === initial) ?? contributions[0]
  const [number, setNumber] = useState(first?.sdg.number)
  if (contributions.length === 0) return null
  const current = contributions.find((c) => c.sdg.number === number) ?? first
  if (!current) return null
  const { business } = current

  return (
    <div className="sdgwrap">
      <ul aria-label="Choose a goal" className="sdgtiles">
        {contributions.map(({ sdg }) => (
          <li key={sdg.number}>
            <button
              aria-label={`Goal ${sdg.number}: ${sdg.name}`}
              aria-pressed={sdg.number === current.sdg.number}
              className="sdgtile"
              style={{ ['--sdg' as string]: sdg.colour }}
              type="button"
              onClick={() => setNumber(sdg.number)}
            >
              <Media decorative media={sdg.icon} sizes="90px" />
            </button>
          </li>
        ))}
      </ul>
      <div aria-live="polite" className="sdgout">
        <div className="sdgout__num">Goal {current.sdg.number}</div>
        <h3>{current.sdg.name}</h3>
        <p>{current.text}</p>
        {business ? (
          <div className="sdgout__by">
            <Media decorative media={business.logoOnDark} sizes="40px" />
            <span>Delivered through {business.name}</span>
          </div>
        ) : null}
      </div>
    </div>
  )
}
