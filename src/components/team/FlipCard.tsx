'use client'

import { useId, useState, type ReactNode } from 'react'

import { TEAM_LABELS as L } from './labels'

/**
 * A card that turns over. One button covers the card and toggles it (`aria-pressed`); the face that
 * is turned away is `inert` and hidden from screen readers; no heading sits inside the button.
 * The back scrolls instead of clipping when its text is long.
 */
export function FlipCard({
  name,
  role,
  front,
  back,
  large = false,
}: {
  name: string
  role: string
  /** The front face: avatar, role and name (a heading). */
  front: ReactNode
  /** The back face. */
  back: ReactNode
  large?: boolean
}) {
  const [flipped, setFlipped] = useState(false)
  const backId = useId()
  return (
    <div className={`flip${large ? ' flip--large' : ''}`} data-flipped={flipped ? 'true' : 'false'}>
      <button
        aria-describedby={flipped ? backId : undefined}
        aria-label={`${name}, ${role}. ${L.flipAction}`}
        aria-pressed={flipped}
        className="flip__btn"
        type="button"
        onClick={() => setFlipped((now) => !now)}
      />
      <div className="flip__in">
        <div aria-hidden={flipped} className="face front" inert={flipped}>
          {front}
          <span aria-hidden="true" className="hint">
            {L.flipHint}
          </span>
        </div>
        <div aria-hidden={!flipped} className="face back" id={backId} inert={!flipped}>
          {back}
        </div>
      </div>
    </div>
  )
}
