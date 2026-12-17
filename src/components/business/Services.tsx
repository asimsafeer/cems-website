'use client'

import { Icon } from '@/components/ui/Icon'
import { Band } from '@/components/ui/primitives'
import { Tabs } from '@/components/ui/Tabs'
import type { IconSet } from '@/icons/registry'
import type { ServiceView } from '@/lib/pages/business'
import type { SectionView } from '@/lib/pages/shared'

import { scrollToSection, useBusinessState } from './BusinessState'
import { Head } from './Head'
import { LABELS } from './labels'

type Links = {
  /** Work-type keys the map can filter by. Empty when the page has no map. */
  mapKeys: string[]
  hasFlagship: boolean
  /** Id of the gallery section, for MEP's "See the project gallery". */
  galleryId: string | null
}

function Panel({
  service,
  links: where,
  onShowOnMap,
}: {
  service: ServiceView
  links: Links
  onShowOnMap: (key: string) => void
}) {
  const canMap = where.mapKeys.includes(service.key)
  const links = [
    canMap && (
      <button key="map" className="link-btn" type="button" onClick={() => onShowOnMap(service.key)}>
        {LABELS.showOnTheMap} →
      </button>
    ),
    where.hasFlagship && (
      <a key="flagship" className="link-btn" href="#flagship">
        {LABELS.seeFlagship} →
      </a>
    ),
    where.galleryId && (
      <a key="gallery" className="link-btn" href={`#${where.galleryId}`}>
        {LABELS.seeGallery} →
      </a>
    ),
  ].filter(Boolean)

  return (
    <div className="svcpanel">
      <h3>{service.name}</h3>
      <p>{service.description}</p>
      {service.figure ? (
        <div className="proof">
          <div className="fig__value">
            {service.figure.value}
            {service.figure.suffix ? <i className="fig__suffix">{service.figure.suffix}</i> : null}
          </div>
          {service.figure.label ? <span>{service.figure.label}</span> : null}
        </div>
      ) : null}
      {service.delivers.length > 0 || service.examples.length > 0 ? (
        <div className="cols">
          {service.delivers.length > 0 ? (
            <div>
              <h4>{LABELS.whatWeDeliver}</h4>
              <ul className="tick">
                {service.delivers.map((text) => (
                  <li key={text}>{text}</li>
                ))}
              </ul>
            </div>
          ) : null}
          {service.examples.length > 0 ? (
            <div>
              <h4>{LABELS.whereWeHaveDoneIt}</h4>
              <ul className="tick">
                {service.examples.map((text) => (
                  <li key={text}>{text}</li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
      ) : null}
      {links.length > 0 ? <div className="svcpanel__links">{links}</div> : null}
    </div>
  )
}

/**
 * Services as vertical tabs (roving tabindex, arrows, Home and End). The first service is selected
 * on load. The orbit's "Explore this service" selects one from outside, "Show on the map" sets
 * the map's work-type chip.
 */
export function Services({
  section,
  items,
  iconSet,
  links,
}: {
  section: SectionView
  items: ServiceView[]
  iconSet: IconSet | undefined
  links: Links
}) {
  const { service: selected, setService, setMapType } = useBusinessState()
  const set = iconSet

  return (
    <Band aria-labelledby="services-h" id="services" tone="grey">
      <Head id="services-h" section={section} />
      <Tabs
        className="svcgrid"
        label={LABELS.services}
        orientation="vertical"
        tabs={items.map((service) => ({
          id: service.key,
          label: (
            <>
              {set ? <Icon className="svc__icon" name={service.icon} set={set} /> : null}
              <span className="svc__text">
                <b>{service.name}</b>
                {service.short ? <small>{service.short}</small> : null}
              </span>
            </>
          ),
          content: (
            <Panel
              links={links}
              service={service}
              onShowOnMap={(key) => {
                setMapType(key)
                scrollToSection('where')
              }}
            />
          ),
        }))}
        value={selected}
        onValueChange={setService}
      />
    </Band>
  )
}
