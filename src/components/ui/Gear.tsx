import { useId } from 'react'

type Props = {
  teeth?: 12 | 16
  /** Decorative by default. Provide a label when the gear carries meaning. */
  label?: string
  initials?: string
}

/** Points of a gear outline centred on (50, 50). */
export function gearPath(teeth: number, outer = 46, inner = 38): string {
  const step = (Math.PI * 2) / teeth
  const points: string[] = []
  for (let i = 0; i < teeth; i++) {
    const a = i * step
    const spans = [
      [a - step * 0.28, inner],
      [a - step * 0.18, outer],
      [a + step * 0.18, outer],
      [a + step * 0.28, inner],
    ] as const
    for (const [angle, radius] of spans) {
      points.push(
        `${(50 + radius * Math.cos(angle)).toFixed(2)},${(50 + radius * Math.sin(angle)).toFixed(2)}`,
      )
    }
  }
  return `M${points.join('L')}Z`
}

/** Gear avatar. Each instance gets unique ids so several can share a page. */
export function Gear({ teeth = 12, label, initials }: Props) {
  const uid = useId()
  const clipId = `${uid}-clip`
  return (
    <svg
      aria-hidden={label ? undefined : true}
      aria-label={label}
      className="gear"
      focusable="false"
      role={label ? 'img' : undefined}
      viewBox="0 0 100 100"
    >
      <defs>
        <clipPath id={clipId}>
          <circle cx="50" cy="50" r="30" />
        </clipPath>
      </defs>
      <g className="gear__teeth">
        <path d={gearPath(teeth)} fill="var(--orange)" />
      </g>
      <circle cx="50" cy="50" r="33" fill="var(--charcoal)" />
      <g clipPath={`url(#${clipId})`}>
        {initials ? (
          <text
            dominantBaseline="central"
            fill="var(--white)"
            fontSize="26"
            fontWeight="800"
            textAnchor="middle"
            x="50"
            y="52"
          >
            {initials.slice(0, 3)}
          </text>
        ) : null}
      </g>
    </svg>
  )
}
