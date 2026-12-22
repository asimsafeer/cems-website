'use client'

import { useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react'

import { Band } from '@/components/ui/primitives'
import { type RouteMode, routeLayout, stationPosition, stepStation } from '@/lib/route'
import type { BusinessPageData } from '@/lib/pages/business'

type RouteData = NonNullable<NonNullable<BusinessPageData['om']>['route']>

import { Head } from './Head'
import { LABELS } from './labels'

const NARROW = '(max-width: 700px)'

/** True at 700px and below, where the route runs top to bottom. Horizontal on the server. */
function useNarrow(): boolean {
  return useSyncExternalStore(
    (notify) => {
      const query = window.matchMedia(NARROW)
      query.addEventListener('change', notify)
      return () => query.removeEventListener('change', notify)
    },
    () => window.matchMedia(NARROW).matches,
    () => false,
  )
}

/**
 * Schematic map of the whole route, not to scale. Stations are one keyboard group: arrow keys move
 * along the line, Home and End jump to the ends, Enter or Space selects. Selecting a station shows
 * its name, its place on the route, its depot and its facts. The drawing widens its box so no label
 * is clipped, and turns top-to-bottom (east at the top) on a narrow screen.
 */
export function RouteMap({ route, name }: { route: RouteData; name: string }) {
  const narrow = useNarrow()
  const [selected, setSelected] = useState<number | null>(null)
  const [focusIndex, setFocusIndex] = useState(0)
  const refs = useRef<(SVGGElement | null)[]>([])
  const svgRef = useRef<SVGSVGElement>(null)
  // Drawing units per screen pixel, so the invisible tap target stays at least 24 CSS px across.
  const [unitsPerPx, setUnitsPerPx] = useState(1)
  useLayoutEffect(() => {
    const svg = svgRef.current
    if (!svg) return
    const update = () => {
      const box = svg.viewBox.baseVal
      const scale = Math.min(
        svg.clientWidth / Math.max(box.width, 1),
        svg.clientHeight > 0 ? svg.clientHeight / Math.max(box.height, 1) : Infinity,
      )
      setUnitsPerPx(1 / Math.max(scale, 0.01))
    }
    update()
    const observer = new ResizeObserver(update)
    observer.observe(svg)
    return () => observer.disconnect()
  })
  if (route.stations.length === 0) return null

  const mode: RouteMode = narrow ? 'vertical' : 'horizontal'
  const count = route.stations.length
  const layout = routeLayout(route.stations, mode)
  const tabStop = Math.min(selected ?? focusIndex, count - 1)
  const station = selected === null ? null : route.stations[selected]

  const onKeyDown = (event: React.KeyboardEvent, index: number) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      setSelected((now) => (now === index ? null : index))
      return
    }
    if (event.key === 'Escape') {
      setSelected(null)
      return
    }
    const next = stepStation(index, count, event.key, mode)
    if (
      next !== index ||
      ['ArrowRight', 'ArrowLeft', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(event.key)
    ) {
      event.preventDefault()
      setFocusIndex(next)
      refs.current[next]?.focus()
    }
  }

  return (
    <Band aria-labelledby="where-h" id="where">
      <Head id="where-h" section={route.section} />
      <div className="route">
        <div className="route__map">
          <svg
            aria-label={route.section.heading || `${name} route`}
            ref={svgRef}
            className="route__svg"
            role="group"
            viewBox={`${layout.viewBox.x} ${layout.viewBox.y} ${layout.viewBox.width} ${layout.viewBox.height}`}
          >
            <path
              className="rline"
              d={`M${layout.line.x1} ${layout.line.y1} L${layout.line.x2} ${layout.line.y2}`}
            />
            {layout.stations.map((placed) => {
              const s = route.stations[placed.index]
              if (!s) return null
              const { position, of } = stationPosition(placed.index, count)
              const on = selected === placed.index
              return (
                <g
                  key={placed.index}
                  ref={(el) => {
                    refs.current[placed.index] = el
                  }}
                  aria-label={`${s.name}${s.depot ? ` ${s.depot}` : ''}, station ${position} of ${of}`}
                  aria-pressed={on}
                  className="stn"
                  data-key={placed.key ? 'true' : 'false'}
                  data-on={on ? 'true' : 'false'}
                  role="button"
                  tabIndex={placed.index === tabStop ? 0 : -1}
                  onClick={() => {
                    setSelected((now) => (now === placed.index ? null : placed.index))
                    setFocusIndex(placed.index)
                  }}
                  onFocus={() => setFocusIndex(placed.index)}
                  onKeyDown={(event) => onKeyDown(event, placed.index)}
                >
                  <circle
                    className="stn__hit"
                    cx={placed.x}
                    cy={placed.y}
                    r={Math.min(40, Math.max(16, 12 * unitsPerPx))}
                  />
                  <circle cx={placed.x} cy={placed.y} r={placed.key ? 9 : 6} />
                  <text
                    textAnchor={placed.label.anchor}
                    transform={
                      placed.label.rotate
                        ? `rotate(${placed.label.rotate} ${placed.label.x} ${placed.label.y})`
                        : undefined
                    }
                    x={placed.label.x}
                    y={placed.label.y}
                  >
                    {s.name}
                  </text>
                  {placed.depot ? (
                    mode === 'horizontal' ? (
                      <>
                        <rect
                          className="stn__depot"
                          height={14}
                          rx={2}
                          width={14}
                          x={placed.depot.x - 7}
                          y={placed.y + 18}
                        />
                        <text
                          className="dep"
                          textAnchor={placed.depot.anchor}
                          x={placed.depot.x}
                          y={placed.depot.y + 18}
                        >
                          {` ${placed.depot.name}`}
                        </text>
                      </>
                    ) : (
                      <text
                        className="dep"
                        textAnchor={placed.depot.anchor}
                        x={placed.depot.x}
                        y={placed.depot.y}
                      >
                        {` ${placed.depot.name}`}
                      </text>
                    )
                  ) : null}
                </g>
              )
            })}
            <text
              className="cmp"
              textAnchor={layout.captions.east.anchor}
              x={layout.captions.east.x}
              y={layout.captions.east.y}
            >
              {mode === 'horizontal' ? 'East →' : 'East'}
            </text>
            <text
              className="cmp"
              textAnchor={layout.captions.west.anchor}
              x={layout.captions.west.x}
              y={layout.captions.west.y}
            >
              {mode === 'horizontal' ? '← West' : 'West'}
            </text>
          </svg>
          <ul aria-label="Map key" className="map__legend route__legend">
            <li>
              <span className="route__swatch" data-kind="station" /> Station
            </li>
            <li>
              <span className="route__swatch" data-kind="end" /> {LABELS.route.endStation}
            </li>
            <li>
              <span className="route__swatch" data-kind="depot" /> Depot
            </li>
            <li>{LABELS.route.notToScale}</li>
          </ul>
        </div>
        <div className="route__side">
          {route.stats.length > 0 ? (
            <dl className="mstats">
              {route.stats.map((stat) => (
                <div key={stat.label}>
                  <dd>{stat.value}</dd>
                  <dt>{stat.label}</dt>
                </div>
              ))}
            </dl>
          ) : null}
          <div aria-live="polite" className="info">
            {station && selected !== null ? (
              <>
                <h3>{station.name}</h3>
                <p className="info__place">
                  Station {stationPosition(selected, count).position} of {count}
                  {station.depot ? ` · ${station.depot}` : ''}
                </p>
                {station.facts.length > 0 ? (
                  <ul className="facts">
                    {station.facts.map((fact) => (
                      <li key={fact}>{fact}</li>
                    ))}
                  </ul>
                ) : null}
                <button
                  className="btn btn--ghost map__reset"
                  type="button"
                  onClick={() => setSelected(null)}
                >
                  {LABELS.route.wholeRoute}
                </button>
              </>
            ) : (
              <>
                {route.info.heading ? <h3>{route.info.heading}</h3> : null}
                {route.info.subheading ? (
                  <p className="info__place">{route.info.subheading}</p>
                ) : null}
                {route.info.facts.length > 0 ? (
                  <ul className="facts">
                    {route.info.facts.map((fact) => (
                      <li key={fact}>{fact}</li>
                    ))}
                  </ul>
                ) : null}
              </>
            )}
          </div>
        </div>
      </div>
    </Band>
  )
}
