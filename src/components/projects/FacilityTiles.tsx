import { type TileGroupInput, TILE_BOX, layoutTiles } from '@/lib/facility-tiles'

/** One square per facility, grouped by colour, drawn from the numbers an editor entered. No numbers, no picture. */
export function FacilityTiles({ groups }: { groups: TileGroupInput[] }) {
  const { tiles, total } = layoutTiles(groups)
  if (total === 0) return null
  const legend = groups.filter((g) => g.count > 0)
  const description = `${total} facilities: ${legend.map((g) => `${g.count} ${g.label}`).join(', ')}`
  return (
    <figure className="tiles">
      <svg aria-label={description} role="img" viewBox={`0 0 ${TILE_BOX.width} ${TILE_BOX.height}`}>
        {tiles.map((tile, i) => (
          <rect
            key={i}
            data-tone={tile.tone}
            height={tile.size}
            rx={Math.max(1, tile.size * 0.18)}
            width={tile.size}
            x={tile.x}
            y={tile.y}
          />
        ))}
      </svg>
      <figcaption>
        <ul className="tiles__key">
          {legend.map((group) => (
            <li key={group.label} data-tone={group.tone}>
              <b>{group.count}</b> {group.label}
            </li>
          ))}
        </ul>
      </figcaption>
    </figure>
  )
}
