'use client'

import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react'

import {
  MAP_VIEWBOX,
  MAP_VIEWBOX_ATTR,
  type MapDistrict,
  type MapFacet,
  type MapGroup,
  type MapLocation,
  type MapSelection,
  chooseLabels,
  clampTooltip,
  facetCounts,
  hitDistricts,
  labelWidth,
  locationForDistrict,
  matchesSelection,
  pinPositions,
  stepIndex,
} from '@/lib/map'

type Props = {
  districts: MapDistrict[]
  locations: MapLocation[]
  /** The filter chips (province, or work type on a business page). "All" is added in front. */
  groups?: MapGroup[]
  /** Several rows of chips (a business map: type of work and province). Wins over `groups`. */
  facets?: MapFacet[]
  /** Controlled filter state. Without it the map keeps its own. */
  selection?: MapSelection
  onSelectionChange?: (selection: MapSelection) => void
  /** What the info panel shows for a selected place. Default: its highlights. */
  renderInfo?: (location: MapLocation, facets: MapFacet[]) => React.ReactNode
  /** Heading for the places that cannot be drawn (work abroad). */
  outsideLabel?: string
  /** Counts shown above the chips. */
  stats?: { value: string; label: string }[]
  legend?: { hit: string; note?: string }
  /** Accessible name of the map. */
  label: string
  /** Noun for the places, singular and plural ("area", "areas"). */
  unit?: [string, string]
  allLabel?: string
}

type Tip = { name: string; x: number; y: number }

/**
 * Outline map of Pakistan's districts with pins for the places CEMS has worked. Filter chips, a
 * list of the places (the accessible equivalent of the pins), an info panel, and a tooltip on hover,
 * focus and tap. Pins form one keyboard group (arrow keys move between them). All data comes in as
 * props, nothing is fetched here.
 */
export function DistrictMap({
  districts,
  locations,
  groups = [],
  facets: facetsProp,
  selection: controlled,
  onSelectionChange,
  renderInfo,
  outsideLabel,
  stats,
  legend,
  label,
  unit = ['area', 'areas'],
  allLabel = 'All',
}: Props) {
  const uid = useId()
  const boxRef = useRef<HTMLDivElement>(null)
  const svgRef = useRef<SVGSVGElement>(null)
  const tipRef = useRef<HTMLDivElement>(null)
  const pinRefs = useRef(new Map<string, SVGGElement>())

  const facets = useMemo<MapFacet[]>(
    () => facetsProp ?? [{ id: 'group', label: 'Filter the map', allLabel, options: groups }],
    [facetsProp, groups, allLabel],
  )
  const [own, setOwn] = useState<MapSelection>({})
  const selection = controlled ?? own
  const setSelection = (next: MapSelection) => {
    setOwn(next)
    onSelectionChange?.(next)
  }
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [tip, setTip] = useState<Tip | null>(null)
  const [k, setK] = useState(2.5)
  const [focusIndex, setFocusIndex] = useState(0)

  const byId = useMemo(() => new Map(districts.map((d) => [d.id, d])), [districts])
  const pins = useMemo(() => pinPositions(locations, byId), [locations, byId])
  const chosen = Object.values(selection).some((key) => key !== null && key !== undefined)
  const visible = useMemo(
    () => locations.filter((l) => matchesSelection(l, selection)),
    [locations, selection],
  )
  const visibleIds = useMemo(() => new Set(visible.map((l) => l.id)), [visible])
  const hits = useMemo(() => hitDistricts(locations), [locations])
  const visiblePins = useMemo(
    () => pins.filter((p) => visibleIds.has(p.location.id)),
    [pins, visibleIds],
  )
  // One path for the national outline. A leading relative "m" would continue from the previous
  // district when joined, so make the first point absolute and keep the rest relative ("M x,y l ...").
  const outline = useMemo(
    () =>
      districts
        .map((d) => d.d.trim().replace(/^m\s*(-?[\d.]+)[,\s]\s*(-?[\d.]+)/, 'M$1,$2 l'))
        .join(' '),
    [districts],
  )

  // A place chosen before a chip changed drops out of the selection if the chip hides it.
  const selected = visible.find((l) => l.id === selectedId) ?? null
  const activeFacet = facets.find((f) => selection[f.id]) ?? null
  const activeGroup = activeFacet?.options.find((o) => o.key === selection[activeFacet.id]) ?? null
  const lit = useMemo(
    () =>
      selected ? new Set(selected.districtIds) : chosen ? hitDistricts(visible) : new Set<string>(),
    [selected, chosen, visible],
  )

  // Keep pin and label sizes constant on screen while the drawing scales.
  useLayoutEffect(() => {
    const svg = svgRef.current
    if (!svg) return
    // Screen pixels per drawing unit: the drawing fits its box by width or by height, whichever is smaller.
    const update = () =>
      setK(
        1 /
          Math.max(
            Math.min(
              svg.clientWidth / MAP_VIEWBOX.width,
              svg.clientHeight > 0 ? svg.clientHeight / MAP_VIEWBOX.height : Infinity,
            ),
            0.01,
          ),
      )
    update()
    const observer = new ResizeObserver(update)
    observer.observe(svg)
    return () => observer.disconnect()
  }, [])

  const labelled = useMemo(
    () =>
      chooseLabels(visiblePins, k, {
        selectedId,
        force:
          chosen && visiblePins.length <= 4
            ? new Set(visiblePins.map((p) => p.location.id))
            : undefined,
      }),
    [visiblePins, k, selectedId, chosen],
  )

  // Place the tooltip inside the map box whatever its size.
  useLayoutEffect(() => {
    const el = tipRef.current
    const box = boxRef.current
    if (!el || !box || !tip) return
    const { left, top } = clampTooltip(
      { x: tip.x, y: tip.y },
      { width: el.offsetWidth, height: el.offsetHeight },
      { width: box.clientWidth, height: box.clientHeight },
    )
    el.style.left = `${left}px`
    el.style.top = `${top}px`
  }, [tip])

  // A tap shows the name briefly; hover and focus clear it themselves.
  const tipTimer = useRef<number | undefined>(undefined)
  useEffect(() => () => window.clearTimeout(tipTimer.current), [])
  const showTip = (name: string, clientX: number, clientY: number, autoHide = false) => {
    const box = boxRef.current?.getBoundingClientRect()
    if (!box) return
    window.clearTimeout(tipTimer.current)
    setTip({ name, x: clientX - box.left, y: clientY - box.top })
    if (autoHide) tipTimer.current = window.setTimeout(() => setTip(null), 2500)
  }

  const chooseGroup = (facetId: string, key: string | null) => {
    setSelection({ ...selection, [facetId]: key })
    setSelectedId(null)
    setFocusIndex(0)
    setTip(null)
  }

  const select = (location: MapLocation) => {
    // Choosing a place the chips hide clears the chips, so it can be seen.
    if (!matchesSelection(location, selection)) setSelection({})
    setSelectedId((current) => (current === location.id ? null : location.id))
  }

  const reset = () => {
    setSelection({})
    setSelectedId(null)
    setFocusIndex(0)
    setTip(null)
  }

  const onPinKey = (event: React.KeyboardEvent, index: number, location: MapLocation) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      select(location)
      return
    }
    if (event.key === 'Escape') {
      setSelectedId(null)
      return
    }
    const next = stepIndex(index, visiblePins.length, event.key)
    if (next !== index || ['Home', 'End'].includes(event.key)) {
      event.preventDefault()
      const target = visiblePins[next]
      if (target) {
        setFocusIndex(next)
        pinRefs.current.get(target.location.id)?.focus()
      }
    }
  }

  const showPinTip = (name: string, el: SVGGElement) => {
    const r = el.getBoundingClientRect()
    showTip(name, r.left + r.width / 2, r.top)
  }

  const local = visible.filter((l) => !l.abroad)
  const abroad = visible.filter((l) => l.abroad)
  const word = (n: number) => `${n} ${n === 1 ? unit[0] : unit[1]}`
  const safeIndex = Math.min(focusIndex, Math.max(visiblePins.length - 1, 0))

  return (
    <div className="mapgrid">
      <div ref={boxRef} className="mapbox">
        <svg
          ref={svgRef}
          aria-label={label}
          className="map"
          role="group"
          viewBox={MAP_VIEWBOX_ATTR}
          onPointerLeave={(event) => {
            if (event.pointerType !== 'touch') setTip(null)
          }}
        >
          <path className="map__outline" d={outline} style={{ strokeWidth: 4 * k }} />
          <g className="map__land">
            {districts.map((d) => {
              const hit = hits.has(d.id)
              const state = lit.has(d.id)
                ? 'on'
                : chosen && hit && !activeGroupHas(visible, d.id)
                  ? 'dim'
                  : hit
                    ? 'hit'
                    : 'land'
              return (
                <path
                  key={d.id}
                  className="map__d"
                  d={d.d}
                  data-state={state}
                  onClick={(event) => {
                    const location = locationForDistrict(locations, d.id)
                    showTip(d.name, event.clientX, event.clientY, true)
                    if (location) select(location)
                  }}
                  onPointerLeave={(event) => {
                    if (event.pointerType !== 'touch') setTip(null)
                  }}
                  onPointerMove={(event) => {
                    if (event.pointerType !== 'touch') showTip(d.name, event.clientX, event.clientY)
                  }}
                />
              )
            })}
          </g>
          <g className="map__pins">
            {pins.map((pin) => {
              const { location } = pin
              const inGroup = visibleIds.has(location.id)
              const index = visiblePins.findIndex((p) => p.location.id === location.id)
              const major = location.highlights.length > 0
              const isSelected = location.id === selectedId
              const r = (major ? 7 : 5) * k
              const wide = labelWidth(location.name, k)
              const flip = pin.x + 14 * k + wide > MAP_VIEWBOX.x + MAP_VIEWBOX.width
              return (
                <g
                  key={location.id}
                  ref={(el) => {
                    if (el) pinRefs.current.set(location.id, el)
                    else pinRefs.current.delete(location.id)
                  }}
                  aria-hidden={inGroup ? undefined : true}
                  aria-label={`${location.name}${location.place ? `, ${location.place}` : ''}`}
                  aria-pressed={inGroup ? isSelected : undefined}
                  className="map__pin"
                  data-dim={inGroup ? 'false' : 'true'}
                  data-selected={isSelected ? 'true' : 'false'}
                  role={inGroup ? 'button' : undefined}
                  tabIndex={inGroup ? (index === safeIndex ? 0 : -1) : undefined}
                  transform={`translate(${pin.x} ${pin.y})`}
                  onBlur={() => setTip(null)}
                  onClick={() => inGroup && select(location)}
                  onFocus={(event) => {
                    if (!inGroup) return
                    setFocusIndex(index)
                    showPinTip(location.name, event.currentTarget)
                  }}
                  onKeyDown={(event) => inGroup && onPinKey(event, index, location)}
                  onPointerEnter={(event) => {
                    if (inGroup && event.pointerType !== 'touch')
                      showPinTip(location.name, event.currentTarget)
                  }}
                  onPointerLeave={(event) => {
                    if (event.pointerType !== 'touch') setTip(null)
                  }}
                >
                  {/* Invisible, at least 24 CSS px across: a comfortable tap target. */}
                  <circle className="map__hit" r={13 * k} />
                  <circle className="map__dot" r={r} style={{ strokeWidth: 2 * k }} />
                  {labelled.has(location.id) && inGroup ? (
                    <text
                      className="map__label"
                      style={{ fontSize: 13 * k, strokeWidth: 3 * k }}
                      textAnchor={flip ? 'end' : 'start'}
                      x={(flip ? -1 : 1) * (r + 5 * k)}
                      y={4.5 * k}
                    >
                      {location.name}
                    </text>
                  ) : null}
                </g>
              )
            })}
          </g>
        </svg>
        {tip ? (
          <div ref={tipRef} aria-hidden="true" className="map__tip">
            {tip.name}
          </div>
        ) : null}
        <ul aria-label="Map key" className="map__legend">
          <li>
            <span className="map__swatch" data-state="hit" />{' '}
            {legend?.hit ?? 'Where we have worked'}
          </li>
          <li>
            <span className="map__swatch" data-state="on" /> Selected
          </li>
          <li>
            <span className="map__swatch map__swatch--pin" /> Place
          </li>
          {legend?.note ? <li>{legend.note}</li> : null}
        </ul>
      </div>

      <div className="mapside">
        {stats && stats.length > 0 ? (
          <dl className="mstats">
            {stats.map((stat) => (
              <div key={stat.label}>
                <dd>{stat.value}</dd>
                <dt>{stat.label}</dt>
              </div>
            ))}
          </dl>
        ) : null}

        {facets.map((facet) => {
          const counts = facetCounts(locations, facet, selection)
          const pool = locations.filter((l) =>
            matchesSelection(l, { ...selection, [facet.id]: null }),
          )
          return (
            <div key={facet.id} aria-label={facet.label} className="chips" role="group">
              <button
                aria-pressed={!selection[facet.id]}
                className="chip"
                type="button"
                onClick={() => chooseGroup(facet.id, null)}
              >
                {facet.allLabel ?? allLabel} <b>{pool.length}</b>
              </button>
              {counts.map((g) => (
                <button
                  key={g.key}
                  aria-pressed={selection[facet.id] === g.key}
                  className="chip"
                  type="button"
                  onClick={() => chooseGroup(facet.id, g.key)}
                >
                  {g.colour ? (
                    <span aria-hidden="true" className="dt" style={{ background: g.colour }} />
                  ) : null}
                  {g.label} <b>{g.count}</b>
                </button>
              ))}
            </div>
          )
        })}

        <div aria-live="polite" className="info" id={`${uid}-info`}>
          {selected ? (
            renderInfo ? (
              renderInfo(selected, facets)
            ) : (
              <>
                <h3>{selected.name}</h3>
                {selected.place ? <p className="info__place">{selected.place}</p> : null}
                {selected.highlights.length > 0 ? (
                  <ul className="info__list">
                    {selected.highlights.map((text) => (
                      <li key={text}>{text}</li>
                    ))}
                  </ul>
                ) : null}
              </>
            )
          ) : (
            <>
              <h3>{activeGroup ? activeGroup.label : `All ${unit[1]}`}</h3>
              <p className="info__place">{word(visible.length)}</p>
              {activeGroup?.summary ? <p>{activeGroup.summary}</p> : null}
            </>
          )}
        </div>

        {visible.length === 0 ? (
          <p className="empty">No {unit[1]} to show.</p>
        ) : (
          <>
            <ul aria-label={`List of ${unit[1]}`} className="locs">
              {local.map((location) => (
                <li key={location.id}>
                  <button
                    aria-pressed={location.id === selectedId}
                    className="loc"
                    type="button"
                    onClick={() => select(location)}
                  >
                    {location.name}
                  </button>
                </li>
              ))}
            </ul>
            {abroad.length > 0 ? (
              <>
                <h4 className="locs__outside">{outsideLabel}</h4>
                <ul aria-label={outsideLabel} className="locs">
                  {abroad.map((location) => (
                    <li key={location.id}>
                      <button
                        aria-pressed={location.id === selectedId}
                        className="loc"
                        type="button"
                        onClick={() => select(location)}
                      >
                        {location.name}
                      </button>
                    </li>
                  ))}
                </ul>
              </>
            ) : null}
          </>
        )}

        {chosen || selectedId !== null ? (
          <button className="btn btn--ghost map__reset" type="button" onClick={reset}>
            Show all {unit[1]}
          </button>
        ) : null}
      </div>
    </div>
  )
}

function activeGroupHas(visible: MapLocation[], districtId: string): boolean {
  return visible.some((l) => l.districtIds.includes(districtId))
}
