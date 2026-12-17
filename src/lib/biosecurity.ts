/** "Layer 2 of 4: Farm grounds", read by screen readers on every control. */
export function layerLabel(index: number, count: number, name: string): string {
  return `Layer ${index + 1} of ${count}: ${name}`
}

/** The visible heading in the detail panel. */
export function layerHeading(index: number, count: number, name: string): string {
  return `Layer ${index + 1} of ${count} · ${name}`
}

export type Inset = { top: number; side: number; bottom: number }

/**
 * Insets (percent) for nested layers. Layer 0 fills the box; each next layer steps in evenly, so
 * later layers (later in the DOM) sit on top of earlier ones. For four layers this gives the
 * approved 0, 13/9/9, 27/18/18 and 41/27/27.
 */
export function layerInsets(count: number): Inset[] {
  if (count <= 0) return []
  const last = Math.max(count - 1, 1)
  return Array.from({ length: count }, (_, i) => ({
    top: Math.floor((i * 41) / last),
    side: Math.floor((i * 27) / last),
    bottom: Math.floor((i * 27) / last),
  }))
}
