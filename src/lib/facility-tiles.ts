/**
 * Layout of the tile picture on a case study: one small square per facility, grouped by colour.
 * Pure, so the picture is always exactly as many squares as the numbers say.
 */

export type TileGroupInput = { label: string; count: number; tone: 'primary' | 'dark' | 'neutral' }
export type Tile = {
  x: number
  y: number
  size: number
  tone: TileGroupInput['tone']
  group: number
}

export const TILE_BOX = { width: 440, height: 360 } as const
const GAP = 4

export function layoutTiles(
  groups: readonly TileGroupInput[],
  box: { width: number; height: number } = TILE_BOX,
): { tiles: Tile[]; total: number } {
  const clean = groups
    .map((group) => ({ ...group, count: Math.max(0, Math.floor(group.count)) }))
    .filter((group) => Number.isFinite(group.count) && group.count > 0)
  const total = clean.reduce((sum, group) => sum + group.count, 0)
  if (total === 0) return { tiles: [], total: 0 }

  const cols = Math.max(1, Math.ceil(Math.sqrt((total * box.width) / box.height)))
  const rows = Math.ceil(total / cols)
  const size = Math.max(
    1,
    Math.min((box.width - GAP * (cols - 1)) / cols, (box.height - GAP * (rows - 1)) / rows),
  )
  const gridWidth = cols * size + (cols - 1) * GAP
  const gridHeight = rows * size + (rows - 1) * GAP
  const left = (box.width - gridWidth) / 2
  const top = (box.height - gridHeight) / 2

  const tiles: Tile[] = []
  let index = 0
  for (const [group, entry] of clean.entries()) {
    for (let i = 0; i < entry.count; i += 1) {
      tiles.push({
        x: Math.round((left + (index % cols) * (size + GAP)) * 100) / 100,
        y: Math.round((top + Math.floor(index / cols) * (size + GAP)) * 100) / 100,
        size: Math.round(size * 100) / 100,
        tone: entry.tone,
        group,
      })
      index += 1
    }
  }
  return { tiles, total }
}
