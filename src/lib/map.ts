/**
 * Pure logic for the district map (About "Our outreach", later the Energy and MEP "Where we work").
 * No React, no fetching: the component passes data in and draws what these functions return.
 */

/** The district paths are already projected into this box (appendix F), so no runtime projection. */
export const MAP_VIEWBOX = { x: 27, y: 28, width: 1628, height: 1544 } as const
export const MAP_VIEWBOX_ATTR = `${MAP_VIEWBOX.x} ${MAP_VIEWBOX.y} ${MAP_VIEWBOX.width} ${MAP_VIEWBOX.height}`

export type MapDistrict = {
  /** Stable code such as "peshawar". */
  id: string
  name: string
  /** Province key, used only to dim districts outside the selected group. */
  province: string
  cx: number
  cy: number
  /** SVG path data (absolute or relative move/line/close commands). */
  d: string
}

export type MapLocation = {
  id: string
  name: string
  /** Filter groups this location belongs to (province keys, or work types on a business page). */
  groups: string[]
  /** Short readable place such as the province name. */
  place?: string
  /** Codes of the districts that are highlighted for this location, in order. */
  districtIds: string[]
  highlights: string[]
}

export type MapGroup = { key: string; label: string; summary?: string }

export type MapGroupWithCount = MapGroup & { count: number }

/** Chips: "All" first (counted over every location), then each group with its own count. */
export function groupCounts(
  locations: readonly MapLocation[],
  groups: readonly MapGroup[],
): MapGroupWithCount[] {
  return groups.map((group) => ({
    ...group,
    count: locations.filter((location) => location.groups.includes(group.key)).length,
  }))
}

/** Locations in a group, or all of them when `group` is null. */
export function locationsIn(
  locations: readonly MapLocation[],
  group: string | null,
): MapLocation[] {
  return group === null ? [...locations] : locations.filter((l) => l.groups.includes(group))
}

/** Locations that cannot be drawn (they have no district, for example work abroad). */
export function placeable(location: MapLocation, byId: ReadonlyMap<string, MapDistrict>): boolean {
  return location.districtIds.some((id) => byId.has(id))
}

export type Pin = {
  location: MapLocation
  x: number
  y: number
}

/** Distance, in map units, between pins that would otherwise sit on the same centroid. */
const SPREAD = 26

/**
 * Where each pin goes: at the centroid of the location's last district (the prototype's rule, so
 * "Dir" sits on lower Dir). Pins that land on the same spot (Chaman and Killa Abdullah share a
 * district) are fanned out on a small circle, so each stays visible and clickable.
 */
export function pinPositions(
  locations: readonly MapLocation[],
  byId: ReadonlyMap<string, MapDistrict>,
): Pin[] {
  const pins: Pin[] = []
  const stacks = new Map<string, Pin[]>()
  for (const location of locations) {
    const district = [...location.districtIds]
      .reverse()
      .map((id) => byId.get(id))
      .find((d): d is MapDistrict => Boolean(d))
    if (!district) continue
    const pin = { location, x: district.cx, y: district.cy }
    pins.push(pin)
    const key = `${Math.round(pin.x)}:${Math.round(pin.y)}`
    stacks.set(key, [...(stacks.get(key) ?? []), pin])
  }
  for (const stack of stacks.values()) {
    if (stack.length < 2) continue
    stack.forEach((pin, index) => {
      const angle = -Math.PI / 2 + (index / stack.length) * Math.PI * 2
      pin.x += Math.cos(angle) * SPREAD
      pin.y += Math.sin(angle) * SPREAD
    })
  }
  return pins
}

/** Which districts are highlighted ("hit"): any district named by a location. */
export function hitDistricts(locations: readonly MapLocation[]): Set<string> {
  return new Set(locations.flatMap((location) => location.districtIds))
}

/** First location whose districts include `districtId` (clicking a highlighted district selects it). */
export function locationForDistrict(
  locations: readonly MapLocation[],
  districtId: string,
): MapLocation | undefined {
  return locations.find((location) => location.districtIds.includes(districtId))
}

export type LabelBox = { x: number; y: number; width: number; height: number }

/** Rough width of a label in map units. `k` is map units per CSS pixel; the font is 13 CSS px. */
export function labelWidth(text: string, k: number): number {
  return text.length * 7.4 * k + 10 * k
}

const overlaps = (a: LabelBox, b: LabelBox): boolean =>
  a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height

/**
 * Choose which pins get a text label so none overlap: more important pins (more highlights) first,
 * the selected pin always. Pins listed in `force` are labelled too (a small group, or a selection).
 * Returns the ids to label.
 */
export function chooseLabels(
  pins: readonly Pin[],
  k: number,
  options: { selectedId?: string | null; force?: ReadonlySet<string> } = {},
): Set<string> {
  const chosen = new Set<string>()
  const boxes: LabelBox[] = []
  const boxFor = (pin: Pin): LabelBox => ({
    x: pin.x - 6 * k,
    y: pin.y - 18 * k,
    width: labelWidth(pin.location.name, k) + 12 * k,
    height: 22 * k,
  })
  const ordered = [...pins].sort(
    (a, b) =>
      Number(b.location.id === options.selectedId) - Number(a.location.id === options.selectedId) ||
      Number(options.force?.has(b.location.id) ?? false) -
        Number(options.force?.has(a.location.id) ?? false) ||
      b.location.highlights.length - a.location.highlights.length,
  )
  for (const pin of ordered) {
    const mustShow = pin.location.id === options.selectedId || options.force?.has(pin.location.id)
    if (!mustShow && pin.location.highlights.length === 0) continue
    const box = boxFor(pin)
    if (!mustShow && boxes.some((other) => overlaps(box, other))) continue
    chosen.add(pin.location.id)
    boxes.push(box)
  }
  return chosen
}

/** Keep a tooltip of `width` x `height` (CSS px) centred on `x`, above `y`, inside a container. */
export function clampTooltip(
  point: { x: number; y: number },
  size: { width: number; height: number },
  container: { width: number; height: number },
  gap = 14,
): { left: number; top: number } {
  const half = size.width / 2
  const left = Math.min(Math.max(point.x, half), Math.max(container.width - half, half))
  let top = point.y - size.height - gap
  if (top < 0) top = Math.min(point.y + gap, Math.max(container.height - size.height, 0))
  return { left, top }
}

/** Next index when moving through `count` pins with the arrow keys. Wraps. */
export function stepIndex(current: number, count: number, key: string): number {
  if (count <= 0) return 0
  if (key === 'Home') return 0
  if (key === 'End') return count - 1
  if (key === 'ArrowRight' || key === 'ArrowDown') return (current + 1) % count
  if (key === 'ArrowLeft' || key === 'ArrowUp') return (current - 1 + count) % count
  return current
}
