'use client'

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'

type Ctx = {
  /** The unit shown in the organogram panel. */
  unit: string
  /** Whose people are lit in the dot map: `director`, `ceo` or a unit key. */
  leader: string
  selectUnit: (slug: string) => void
  selectLeader: (leader: string) => void
}

const TeamState = createContext<Ctx | null>(null)

/** Holds the one selection shared by the hero, the organogram and the dot map, so they agree. */
export function TeamProvider({ first, children }: { first: string; children: ReactNode }) {
  const [unit, setUnit] = useState(first)
  const [leader, setLeader] = useState(first)
  const selectUnit = useCallback((slug: string) => {
    setUnit(slug)
    setLeader(slug)
  }, [])
  const value = useMemo(
    () => ({ unit, leader, selectUnit, selectLeader: setLeader }),
    [unit, leader, selectUnit],
  )
  return <TeamState.Provider value={value}>{children}</TeamState.Provider>
}

export function useTeamState(): Ctx {
  const ctx = useContext(TeamState)
  if (!ctx) throw new Error('useTeamState needs a TeamProvider')
  return ctx
}
