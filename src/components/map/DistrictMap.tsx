'use client'

import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react'

import {
  MAP_VIEWBOX,
  MAP_VIEWBOX_ATTR,
  type MapDistrict,
  type MapGroup,
  type MapLocation,
  chooseLabels,
  clampTooltip,
  groupCounts,
  hitDistricts,
  labelWidth,
  locationForDistrict,
  locationsIn,
  pinPositions,
  stepIndex,
} from '@/lib/map'

type Props = {
  districts: MapDistrict[]
  locations: MapLocation[]
  /** The filter chips (province, or work type on a business page). "All" is added in front. */
  groups: MapGroup[]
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
  groups,
  label,
  unit = ['area', 'areas'],
  allLabel = 'All',
}: Props) {
  const uid = useId()
  const boxRef = useRef<HTMLDivElement>(null)
  const svgRef = useRef<SVGSVGElement>(null)
  const tipRef = useRef<HTMLDivElement>(null)
  const pinRefs = useRef(new Map<string, SVGGElement>())

  const [group, setGroup] = useState<string | null>(null)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [tip, setTip] = useState<Tip | null>(null)
  const [k, setK] = useState(2.5)
  const [focusIndex, setFocusIndex] = useState(0)

  const byId = useMemo(() => new Map(districts.map((d) => [d.id, d])), [districts])
  const pins = useMemo(() => pinPositions(locations, byId), [locations, byId])
  const counts = useMemo(() => groupCounts(locations, groups), [locations, groups])
  const visible = useMemo(() => locationsIn(locations, group), [locations, group])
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

  const selected = locations.find((l) => l.id === selectedId) ?? null
  const activeGroup = groups.find((g) => g.key === group) ?? null
  const lit = useMemo(
    () =>
      selected ? new Set(selected.districtIds) : group ? hitDistricts(visible) : new Set<string>(),
    [selected, group, visible],
  )

  // Keep pin and label sizes constant on screen while the drawing scales.
  useLayoutEffect(() => {
    const svg = svgRef.current
    if (!svg) return
    const update = () => setK(MAP_VIEWBOX.width / Math.max(svg.clientWidth, 1))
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
          group && visiblePins.length <= 4
            ? new Set(visiblePins.map((p) => p.location.id))
            : undefined,
      }),
    [visiblePins, k, selectedId, group],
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

  const chooseGroup = (key: string | null) => {
    setGroup(key)
    setSelectedId(null)
    setFocusIndex(0)
    setTip(null)
  }

  const select = (location: MapLocation) => {
    if (group !== null && !location.groups.includes(group)) setGroup(null)
    setSelectedId((current) => (current === location.id ? null : location.id))
  }

  const reset = () => chooseGroup(null)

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
                : group && hit && !activeGroupHas(visible, d.id)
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
            <span className="map__swatch" data-state="hit" /> Where we have worked
          </li>
          <li>
            <span className="map__swatch" data-state="on" /> Selected
          </li>
          <li>
            <span className="map__swatch map__swatch--pin" /> Place
          </li>
        </ul>
      </div>

      <div className="mapside">
        <div aria-label="Filter the map" className="chips" role="group">
          <button
            aria-pressed={group === null}
            className="chip"
            type="button"
            onClick={() => chooseGroup(null)}
          >
            {allLabel} <b>{locations.length}</b>
          </button>
          {counts.map((g) => (
            <button
              key={g.key}
              aria-pressed={group === g.key}
              className="chip"
              type="button"
              onClick={() => chooseGroup(g.key)}
            >
              {g.label} <b>{g.count}</b>
            </button>
          ))}
        </div>

        <div aria-live="polite" className="info" id={`${uid}-info`}>
          {selected ? (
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
          <ul aria-label={`List of ${unit[1]}`} className="locs">
            {visible.map((location) => (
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
        )}

        {group !== null || selectedId !== null ? (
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
