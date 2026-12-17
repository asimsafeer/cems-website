'use client'

import { useState } from 'react'

import { DistrictMap } from '@/components/map/DistrictMap'
import { Band } from '@/components/ui/primitives'
import type { MapFacet, MapLocation, MapSelection } from '@/lib/map'
import type { BusinessPageData } from '@/lib/pages/business'

type MapData = NonNullable<BusinessPageData['map']>

import { useBusinessState } from './BusinessState'
import { Head } from './Head'

function Info({ location, facets }: { location: MapLocation; facets: MapFacet[] }) {
  const colours = new Map(
    (facets.find((f) => f.id === 'type')?.options ?? []).map((o) => [o.key, o.colour]),
  )
  const items = location.items ?? []
  return (
    <>
      <h3>{location.name}</h3>
      {location.place ? <p className="info__place">{location.place}</p> : null}
      {items.length > 0 ? (
        <ul className="info__list info__list--typed">
          {items.map((item) => (
            <li key={`${item.type}-${item.text}`}>
              {colours.get(item.type) ? (
                <span
                  aria-hidden="true"
                  className="dt"
                  style={{ background: colours.get(item.type) }}
                />
              ) : null}
              <span>{item.text}</span>
            </li>
          ))}
        </ul>
      ) : null}
    </>
  )
}

/**
 * "Where we work": the district map with chips for the type of work and for the province, counts
 * worked out from the data, and the places abroad listed beside it. The work-type chip is shared
 * with the services tabs, so "Show on the map" there filters this map.
 */
export function WhereWeWork({ map, name }: { map: MapData; name: string }) {
  const { mapType, setMapType } = useBusinessState()
  const [province, setProvince] = useState<string | null>(null)
  const selection: MapSelection = { type: mapType, province }
  return (
    <Band aria-labelledby="where-h" id="where">
      <Head id="where-h" section={map.section} />
      <DistrictMap
        districts={map.districts}
        facets={map.facets}
        label={map.section.heading || `${name} map`}
        legend={{
          hit: `District with ${name} work`,
          note: 'District boundaries are simplified.',
        }}
        locations={map.locations}
        outsideLabel={map.outsideLabel}
        renderInfo={(location, facets) => <Info facets={facets} location={location} />}
        selection={selection}
        stats={map.stats}
        unit={['place', 'places']}
        onSelectionChange={(next) => {
          setMapType(next.type ?? null)
          setProvince(next.province ?? null)
        }}
      />
    </Band>
  )
}
