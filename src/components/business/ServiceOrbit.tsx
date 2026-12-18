'use client'

import type { ReactNode } from 'react'

import { Icon } from '@/components/ui/Icon'
import { Orbit } from '@/components/ui/Orbit'
import type { IconSet } from '@/icons/registry'
import type { ServiceView } from '@/lib/pages/business'

import { scrollToSection, useBusinessState } from './BusinessState'

/**
 * The hero ring: one planet per service. The needle points at a service on a timer (with a pause
 * button), and on hover or keyboard focus. "Explore this service" selects it and goes to Services.
 */
export function ServiceOrbit({
  services,
  set,
  hub,
  label,
  exploreLabel,
  hasServicesSection,
}: {
  services: ServiceView[]
  set: IconSet
  hub: ReactNode
  label: string
  exploreLabel: string
  hasServicesSection: boolean
}) {
  const { setService } = useBusinessState()
  return (
    <Orbit
      captionExtra={(item, index) => {
        const service = services[index]
        return (
          <>
            {service?.short ? <span className="orbit__short">{service.short}</span> : null}
            {hasServicesSection ? (
              <a
                className="orbit__go"
                href="#services"
                onClick={(event) => {
                  event.preventDefault()
                  setService(item.id)
                  scrollToSection('services')
                }}
              >
                {exploreLabel} →
              </a>
            ) : null}
          </>
        )
      }}
      hub={hub}
      intervalMs={3200}
      items={services.map((service) => ({
        id: service.key,
        label: service.name,
        node: <Icon name={service.icon} set={set} />,
      }))}
      label={label}
    />
  )
}
