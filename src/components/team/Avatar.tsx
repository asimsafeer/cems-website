import { useId } from 'react'

import { GEAR_12, GEAR_16, UNIT_ICONS } from '@/lib/gear'
import type { MediaView } from '@/lib/pages/shared'
import { Media } from '@/components/ui/Media'

type Badge = { kind: 'image'; media: MediaView } | { kind: 'icon'; key: string } | null

/** The badge for a unit: its logo, else its icon, else none. */
export function unitBadge(unit: { slug: string; logo: MediaView | null }): Badge {
  if (unit.logo) return { kind: 'image', media: unit.logo }
  return UNIT_ICONS[unit.slug] ? { kind: 'icon', key: unit.slug } : null
}

/**
 * A gear-shaped avatar: a coloured ring of teeth, a round face with a plain silhouette (or the
 * person's photo, when they agreed to it), and a small badge for the unit. Decorative: the name is
 * always written beside it.
 */
export function GearAvatar({
  color,
  lead = false,
  dark = false,
  badge = null,
  photo = null,
  pure = false,
}: {
  color: string
  lead?: boolean
  dark?: boolean
  badge?: Badge
  photo?: MediaView | null
  /** Draw the teeth only (used by the wheel, which draws its own face). */
  pure?: boolean
}) {
  const clip = useId()
  const inner = dark ? '#2f2f2f' : '#f1f1f1'
  const silhouette = dark ? '#8d8d8d' : '#c9c9c9'
  const face = lead ? 40 : 38
  return (
    <span className="ga-wrap">
      <svg aria-hidden="true" className="ga" focusable="false" viewBox="0 0 100 100">
        <path className="teeth" d={lead ? GEAR_16 : GEAR_12} fill={color} />
        {pure ? null : (
          <>
            <circle cx="50" cy="50" fill={inner} r={face} />
            <clipPath id={clip}>
              <circle cx="50" cy="50" r={face} />
            </clipPath>
            {photo ? null : (
              <g clipPath={`url(#${clip})`} fill={silhouette}>
                <circle cx="50" cy="42" r="14" />
                <path d="M20 92 C20 66 80 66 80 92 Z" />
              </g>
            )}
          </>
        )}
      </svg>
      {badge ? (
        <span className="ga-badge" style={{ borderColor: color }}>
          {badge.kind === 'image' ? (
            <Media decorative media={badge.media} sizes="32px" />
          ) : (
            <svg
              aria-hidden="true"
              color="#1E1E1E"
              focusable="false"
              viewBox="0 0 48 48"
              dangerouslySetInnerHTML={{ __html: UNIT_ICONS[badge.key] ?? '' }}
            />
          )}
        </span>
      ) : null}
      {photo ? (
        <span className="ga-photo">
          <Media decorative media={photo} sizes="96px" />
        </span>
      ) : null}
    </span>
  )
}

/** A unit's mark on the wheel: its logo or icon, centred on the gear. */
export function UnitMark({ unit }: { unit: { slug: string; logo: MediaView | null } }) {
  if (unit.logo)
    return (
      <span className="unit__mark">
        <Media decorative media={unit.logo} sizes="64px" />
      </span>
    )
  const icon = UNIT_ICONS[unit.slug]
  return icon ? (
    <svg
      aria-hidden="true"
      className="unit__mark"
      color="#fff"
      focusable="false"
      viewBox="0 0 48 48"
      dangerouslySetInnerHTML={{ __html: icon }}
    />
  ) : null
}
