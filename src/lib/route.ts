/**
 * Layout and keyboard logic for the schematic BRT route map. Pure, so label clipping and key
 * handling are tested without a browser. The map is schematic: stations are evenly spaced, nothing
 * here is geographic.
 */

/** Rough width of one character of a station label at the map's 13px font, in viewBox units. */
export const CHAR_WIDTH = 7.4

export type RouteMode = 'horizontal' | 'vertical'

export type RouteStationInput = { name: string; depot?: string | null; endStation?: boolean }

export type PlacedStation = {
  /** Index along the route, west (0) to east. */
  index: number
  x: number
  y: number
  /** True for the end stations and any station with a depot: drawn larger. */
  key: boolean
  label: { x: number; y: number; rotate: number; anchor: 'start' | 'end' }
  /** Depot marker (a square under the station) or depot name (vertical layout). */
  depot: { x: number; y: number; name: string; anchor: 'start' | 'middle' | 'end' } | null
}

export type RouteLayout = {
  mode: RouteMode
  viewBox: { x: number; y: number; width: number; height: number }
  line: { x1: number; y1: number; x2: number; y2: number }
  stations: PlacedStation[]
  /** Where the "West" and "East" captions sit. */
  captions: {
    west: { x: number; y: number; anchor: 'start' | 'end' }
    east: { x: number; y: number; anchor: 'start' | 'end' }
  }
}

const ANGLE = (50 * Math.PI) / 180
const EDGE_GAP = 14

const labelLength = (text: string): number => text.length * CHAR_WIDTH

/** Horizontal: x = 40 + k * 1120 / (n - 1), labels rotated -50 degrees. Vertical: east at the top. */
export function routeLayout(stations: readonly RouteStationInput[], mode: RouteMode): RouteLayout {
  const n = stations.length
  const isKey = (s: RouteStationInput, k: number) =>
    Boolean(s.depot) || Boolean(s.endStation) || k === 0 || k === n - 1

  if (mode === 'horizontal') {
    const x0 = 40
    const x1 = 1160
    const y = 250
    const dx = n > 1 ? (x1 - x0) / (n - 1) : 0
    let maxRight = 1200
    let minLeft = 0
    let minTop = 70
    const placed = stations.map((s, k): PlacedStation => {
      const x = x0 + k * dx
      const length = labelLength(s.name)
      // The label starts at (x + 4, y - 18) and rises to the right at 50 degrees.
      maxRight = Math.max(maxRight, x + 4 + length * Math.cos(ANGLE) + EDGE_GAP)
      minTop = Math.min(minTop, y - 18 - length * Math.sin(ANGLE) - EDGE_GAP)
      if (s.depot) {
        // The depot name is centred under its station, so it can reach past either end.
        const half = labelLength(s.depot) / 2
        minLeft = Math.min(minLeft, x - half - EDGE_GAP)
        maxRight = Math.max(maxRight, x + half + EDGE_GAP)
      }
      return {
        index: k,
        x,
        y,
        key: isKey(s, k),
        label: { x: x + 4, y: y - 18, rotate: -50, anchor: 'start' },
        depot: s.depot ? { x, y: y + 32, name: s.depot, anchor: 'middle' } : null,
      }
    })
    return {
      mode,
      viewBox: { x: minLeft, y: minTop, width: maxRight - minLeft, height: y + 100 - minTop },
      line: { x1: x0, y1: y, x2: x1, y2: y },
      stations: placed,
      captions: {
        west: { x: x0, y: y + 78, anchor: 'start' },
        east: { x: x1, y: y + 78, anchor: 'end' },
      },
    }
  }

  const x = 34
  const y0 = 40
  const dy = 30
  let width = 340
  const placed = stations.map((s, k): PlacedStation => {
    const row = n - 1 - k // east at the top
    const y = y0 + row * dy
    const depotLength = s.depot ? labelLength(s.depot) : 0
    // Station name starts at x + 22; a depot name is right-aligned at the edge, with a gap between.
    width = Math.max(width, x + 22 + labelLength(s.name) + (s.depot ? 16 + depotLength : 0) + 14)
    return {
      index: k,
      x,
      y,
      key: isKey(s, k),
      label: { x: x + 22, y: y + 5, rotate: 0, anchor: 'start' },
      depot: s.depot ? { x: 0, y: y + 5, name: s.depot, anchor: 'end' } : null,
    }
  })
  // Depot names sit against the right edge of the (possibly widened) box.
  for (const station of placed) if (station.depot) station.depot.x = width - 14
  const bottom = y0 + dy * Math.max(n - 1, 0)
  return {
    mode,
    viewBox: { x: 0, y: 0, width, height: bottom + 76 },
    line: { x1: x, y1: y0, x2: x, y2: bottom },
    stations: placed,
    captions: {
      east: { x: x - 14, y: y0 - 20, anchor: 'start' },
      west: { x: x - 14, y: bottom + 36, anchor: 'start' },
    },
  }
}

/** Position on screen (0 = first thing you see) for a station index. */
export const visualIndex = (index: number, count: number, mode: RouteMode): number =>
  mode === 'vertical' ? count - 1 - index : index

/**
 * The station to focus after `key`. Right and Down go on in reading order, Left and Up go back,
 * Home and End jump to the first and last on screen. It stops at the ends (a line has ends).
 * Returns the station index (west to east), not the screen position.
 */
export function stepStation(index: number, count: number, key: string, mode: RouteMode): number {
  if (count <= 0) return 0
  const here = visualIndex(index, count, mode)
  let next = here
  if (key === 'ArrowRight' || key === 'ArrowDown') next = Math.min(here + 1, count - 1)
  else if (key === 'ArrowLeft' || key === 'ArrowUp') next = Math.max(here - 1, 0)
  else if (key === 'Home') next = 0
  else if (key === 'End') next = count - 1
  return mode === 'vertical' ? count - 1 - next : next
}

/** "Station 12 of 33", for the panel. */
export const stationPosition = (
  index: number,
  count: number,
): { position: number; of: number } => ({
  position: index + 1,
  of: count,
})
