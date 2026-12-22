/** Gear outlines for the Team page avatars: a ring of teeth around a round face. */
export function gearPath(
  cx: number,
  cy: number,
  outer: number,
  inner: number,
  teeth: number,
): string {
  let d = ''
  for (let k = 0; k < teeth; k += 1) {
    const a = (k * 2 * Math.PI) / teeth
    const w = Math.PI / teeth
    const points: [number, number][] = [
      [inner, a - w * 0.55],
      [outer, a - w * 0.35],
      [outer, a + w * 0.35],
      [inner, a + w * 0.55],
    ]
    points.forEach(([radius, angle], j) => {
      const x = cx + radius * Math.cos(angle)
      const y = cy + radius * Math.sin(angle)
      d += `${k === 0 && j === 0 ? 'M' : 'L'}${x.toFixed(2)} ${y.toFixed(2)}`
    })
  }
  return `${d}Z`
}

export const GEAR_12 = gearPath(50, 50, 49, 43, 12)
export const GEAR_16 = gearPath(50, 50, 49, 44.5, 16)

/** Small icons for units that have no logo, keyed by the unit's key. */
export const UNIT_ICONS: Record<string, string> = {
  bd: '<path d="M14 30 L14 20 L28 13 L28 37 Z" stroke="#EA7622" stroke-width="3" fill="none" stroke-linejoin="round"/><path d="M28 18 C35 18 38 21 38 25 C38 29 35 32 28 32" stroke="currentColor" stroke-width="3" fill="none"/>',
  sys: '<rect x="9" y="11" width="30" height="21" rx="3" stroke="currentColor" stroke-width="3" fill="none"/><path d="M18 39 H30 M24 32 V39" stroke="currentColor" stroke-width="3"/><path d="M15 26 L20 21 L25 25 L32 18" stroke="#EA7622" stroke-width="3" fill="none" stroke-linecap="round"/>',
  fin: '<rect x="9" y="26" width="7" height="13" rx="1" stroke="currentColor" stroke-width="3" fill="none"/><rect x="20.5" y="18" width="7" height="21" rx="1" stroke="currentColor" stroke-width="3" fill="none"/><rect x="32" y="10" width="7" height="29" rx="1" stroke="#EA7622" stroke-width="3" fill="none"/>',
}
