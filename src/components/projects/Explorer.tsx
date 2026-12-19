'use client'

import { useEffect, useMemo, useRef, useState } from 'react'

import { LiveRegion } from '@/components/ui/LiveRegion'
import {
  PAGE_SIZE,
  type ProjectListItem,
  applyFilters,
  facetCounts,
  sortProjects,
} from '@/lib/project-filters'

import { ExplorerView, type ExplorerHandlers, type ExplorerOption } from './ExplorerView'
import { announceLine } from './labels'
import type { ProjectLabels } from './ProjectCard'
import { type ValidLists, useProjectState } from './useProjectState'

type Props = {
  items: ProjectListItem[]
  businesses: ExplorerOption[]
  sectors: ExplorerOption[]
  regions: ExplorerOption[]
  labels: ProjectLabels
  valid: ValidLists
}

const SEARCH_DELAY = 200
const ANNOUNCE_DELAY = 500

/** The interactive explorer: reads and writes the address bar, filters in memory, never waits for the server. */
export function Explorer({ items, businesses, sectors, regions, labels, valid }: Props) {
  const { state, update, clear } = useProjectState(valid)
  const [queryValue, setQueryValue] = useState(state.q)
  const [announcement, setAnnouncement] = useState('')
  const touched = useRef(false)
  const focusIndex = useRef<number | null>(null)
  const lastWritten = useRef(state.q)

  // The address changed from outside (back button, a shared link): follow it.
  useEffect(() => {
    if (state.q !== lastWritten.current) {
      lastWritten.current = state.q
      setQueryValue(state.q)
    }
  }, [state.q])

  // Typing: write the address after a short pause.
  useEffect(() => {
    if (queryValue.trim() === state.q) return
    const timer = window.setTimeout(() => {
      lastWritten.current = queryValue.trim()
      update({ q: queryValue })
    }, SEARCH_DELAY)
    return () => window.clearTimeout(timer)
  }, [queryValue, state.q, update])

  const results = useMemo(
    () => sortProjects(applyFilters(items, state), state.sort),
    [items, state],
  )
  const counts = useMemo(() => facetCounts(items, state), [items, state])

  // Announce the number of matches once, after the changes settle (not on first load).
  const filterKey = [state.q, state.biz, state.sector, state.region, state.year, state.doc].join(
    '|',
  )
  useEffect(() => {
    if (!touched.current) return
    const timer = window.setTimeout(
      () => setAnnouncement(announceLine(results.length)),
      ANNOUNCE_DELAY,
    )
    return () => window.clearTimeout(timer)
  }, [filterKey, results.length])

  // "Show more": move focus to the first item that was added.
  const shown = Math.min(state.show, results.length)
  useEffect(() => {
    const index = focusIndex.current
    if (index === null) return
    const target = document.querySelector<HTMLElement>(`[data-result-index="${index}"]`)
    if (target) {
      focusIndex.current = null
      target.focus()
    }
  }, [shown])

  const handlers = useMemo<ExplorerHandlers>(
    () => ({
      query: setQueryValue,
      toggle: (group, key) => {
        touched.current = true
        const current = state[group]
        update({
          [group]: current.includes(key) ? current.filter((k) => k !== key) : [...current, key],
        })
      },
      clearYear: () => {
        touched.current = true
        update({ year: null })
      },
      toggleDoc: () => {
        touched.current = true
        update({ doc: !state.doc })
      },
      sort: (sort) => {
        touched.current = true
        update({ sort, show: state.show })
      },
      view: (view) => {
        touched.current = true
        update({ view, show: state.show })
      },
      clear: () => {
        touched.current = true
        setQueryValue('')
        lastWritten.current = ''
        clear()
      },
      more: () => {
        touched.current = true
        focusIndex.current = Math.min(state.show, results.length)
        update({ show: state.show + PAGE_SIZE })
      },
    }),
    [state, results.length, update, clear],
  )

  return (
    <ExplorerView
      businesses={businesses}
      counts={counts}
      hasDocuments={items.some((item) => item.hasDoc)}
      labels={labels}
      live={<LiveRegion message={announcement} />}
      on={handlers}
      queryValue={queryValue}
      regions={regions}
      results={results}
      sectors={sectors}
      state={state}
      total={items.length}
    />
  )
}
