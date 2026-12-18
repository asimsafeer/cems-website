'use client'

import { useSearchParams } from 'next/navigation'
import { useCallback, useMemo } from 'react'

import { DEFAULT_STATE, type FilterState, PAGE_SIZE } from '@/lib/project-filters'
import { type ValidValues, parseProjectUrl, serialiseProjectUrl } from '@/lib/project-url'

export type ValidLists = { biz: string[]; sector: string[]; region: string[]; years: number[] }

/**
 * The explorer's state lives in the address bar. This hook reads it (invalid values ignored) and
 * writes it with `history.replaceState`, which Next.js feeds back into `useSearchParams`, so the
 * explorer, the year chart and the region bars always agree and nothing is fetched from the server.
 */
export function useProjectState(valid: ValidLists) {
  const params = useSearchParams()
  const lookup = useMemo<ValidValues>(
    () => ({
      biz: new Set(valid.biz),
      sector: new Set(valid.sector),
      region: new Set(valid.region),
      years: new Set(valid.years),
    }),
    [valid.biz, valid.sector, valid.region, valid.years],
  )
  const state = useMemo(() => parseProjectUrl(params, lookup), [params, lookup])

  const update = useCallback(
    (patch: Partial<FilterState>) => {
      // Read the live address, so two quick changes (a click and a debounced search) never undo each other.
      const current = parseProjectUrl(new URLSearchParams(window.location.search), lookup)
      const next: FilterState = {
        ...current,
        ...patch,
        // Any change to what is listed starts again at the first page, unless the caller keeps it.
        show: patch.show ?? PAGE_SIZE,
      }
      const query = serialiseProjectUrl(next)
      const url = `${window.location.pathname}${query ? `?${query}` : ''}${window.location.hash}`
      // `null`, not the current state: Next.js only syncs `useSearchParams` for calls made without its own state object.
      window.history.replaceState(null, '', url)
    },
    [lookup],
  )

  const clear = useCallback(
    () => update({ ...DEFAULT_STATE, sort: state.sort, view: state.view }),
    [state.sort, state.view, update],
  )

  return { state, update, clear }
}
