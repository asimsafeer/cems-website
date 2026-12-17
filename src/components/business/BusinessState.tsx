'use client'

import { type ReactNode, createContext, useContext, useMemo, useState } from 'react'

type State = {
  /** Key of the selected service. The first one is selected on load. */
  service: string
  setService: (key: string) => void
  /** Work-type chip chosen on the map ("Show on the map" sets it), or null for all work. */
  mapType: string | null
  setMapType: (key: string | null) => void
}

const BusinessContext = createContext<State | null>(null)

/**
 * What the orbit, the services tabs and the map share: which service is selected and which work
 * type the map shows. The page sections stay server-rendered; this wraps them as `children`.
 */
export function BusinessState({
  firstService,
  children,
}: {
  firstService: string
  children: ReactNode
}) {
  const [service, setService] = useState(firstService)
  const [mapType, setMapType] = useState<string | null>(null)
  const value = useMemo(() => ({ service, setService, mapType, setMapType }), [service, mapType])
  return <BusinessContext.Provider value={value}>{children}</BusinessContext.Provider>
}

export function useBusinessState(): State {
  const state = useContext(BusinessContext)
  if (!state) throw new Error('useBusinessState must be used inside <BusinessState>.')
  return state
}

/** Scroll to a section, smoothly unless the visitor asked for less motion, and update the address. */
export function scrollToSection(id: string): void {
  const target = document.getElementById(id)
  if (!target) return
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' })
  history.replaceState(null, '', `#${id}`)
}
