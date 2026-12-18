export type Traveller = 'all' | 'solo' | 'couple' | 'family' | 'business'
export const TRAVELLERS: readonly Traveller[] = ['all', 'solo', 'couple', 'family', 'business']

export type RoomFit = 'fit' | 'not-fit' | 'neutral'

type RoomLike = { suitableFor: readonly string[] }

/**
 * How well a room suits the chosen traveller. "all" is neutral. A room that lists nobody is never a
 * special fit (it is dimmed when a specific group is chosen) but stays selectable.
 */
export function fitFor(room: RoomLike, who: Traveller): RoomFit {
  if (who === 'all') return 'neutral'
  return room.suitableFor.includes(who) ? 'fit' : 'not-fit'
}

/**
 * Which room to show after the traveller chip changes. The current room stays when it still
 * matches (or the chip is "all"); otherwise the first matching room; with no match, the current one.
 */
export function pickRoomAfterFilter(
  rooms: readonly RoomLike[],
  current: number,
  who: Traveller,
): number {
  if (rooms.length === 0) return 0
  const safe = Math.min(Math.max(current, 0), rooms.length - 1)
  if (who === 'all') return safe
  const here = rooms[safe]
  if (here && fitFor(here, who) === 'fit') return safe
  const first = rooms.findIndex((room) => fitFor(room, who) === 'fit')
  return first === -1 ? safe : first
}

/** Wraps an index into 0..count-1 (count 0 gives 0). */
export function wrapIndex(index: number, count: number): number {
  if (count <= 0) return 0
  return ((index % count) + count) % count
}

/** +1 (next) or -1 (previous) for a horizontal swipe longer than the threshold, else 0. */
export function swipeDirection(dx: number, threshold = 40): -1 | 0 | 1 {
  if (Math.abs(dx) <= threshold) return 0
  return dx < 0 ? 1 : -1
}

export type CountedRoom = { kind: 'room' | 'hut'; count: number | null }

/**
 * Totals for the "Find your stay" lead. A kind only has a total when every room of that kind has a
 * count, so a half-filled list never shows a wrong number.
 */
export function roomTotals(rooms: readonly CountedRoom[]): {
  rooms: number | null
  huts: number | null
} {
  const total = (kind: CountedRoom['kind']): number | null => {
    const of = rooms.filter((room) => room.kind === kind)
    if (of.length === 0 || of.some((room) => room.count === null)) return null
    return of.reduce((sum, room) => sum + (room.count ?? 0), 0)
  }
  return { rooms: total('room'), huts: total('hut') }
}

/**
 * Fills `{rooms}` and `{huts}` in editor text. A sentence that still contains an unknown token is
 * dropped, so the page never shows a raw token or a made-up number.
 */
export function fillRoomCounts(
  text: string,
  totals: { rooms: number | null; huts: number | null },
): string {
  const filled = text
    .replace(/\{rooms\}/g, totals.rooms === null ? '{?}' : String(totals.rooms))
    .replace(/\{huts\}/g, totals.huts === null ? '{?}' : String(totals.huts))
  if (!filled.includes('{?}')) return filled
  return filled
    .split(/(?<=[.!?])\s+/)
    .filter((sentence) => !sentence.includes('{?}'))
    .join(' ')
}
