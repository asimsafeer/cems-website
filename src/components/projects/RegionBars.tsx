'use client'

import { percentOf } from '@/lib/numbers'

import { PROJECT_LABELS } from './labels'
import { type ValidLists, useProjectState } from './useProjectState'

type Row = { key: string; label: string; count: number }

/** Projects per region. Several regions can be selected, the same as the region chips above the list. */
export function RegionBars({ rows, max, valid }: { rows: Row[]; max: number; valid: ValidLists }) {
  const { state, update } = useProjectState(valid)
  return (
    <RegionBarsView
      max={max}
      rows={rows}
      selected={state.region}
      onChange={(region) => update({ region })}
    />
  )
}

export function RegionBarsView({
  rows,
  max,
  selected: selectedKeys,
  onChange,
}: {
  rows: Row[]
  max: number
  selected: string[]
  onChange?: (regions: string[]) => void
}) {
  if (rows.length === 0) return null
  return (
    <ul className="regs" aria-label={PROJECT_LABELS.regionLabel}>
      {rows.map((row) => {
        const selected = selectedKeys.includes(row.key)
        return (
          <li key={row.key}>
            <button
              aria-pressed={selected}
              className="rg"
              type="button"
              onClick={
                onChange
                  ? () =>
                      onChange(
                        selected
                          ? selectedKeys.filter((key) => key !== row.key)
                          : [...selectedKeys, row.key],
                      )
                  : undefined
              }
            >
              <span className="sr-only">{`${row.label}: ${row.count} ${row.count === 1 ? 'project' : 'projects'}`}</span>
              <span aria-hidden="true" className="rg__name">
                {row.label}
              </span>
              <span aria-hidden="true" className="rg__track">
                <span className="rg__fill" style={{ width: `${percentOf(row.count, max)}%` }} />
              </span>
              <span aria-hidden="true" className="rg__n">
                {row.count}
              </span>
            </button>
          </li>
        )
      })}
    </ul>
  )
}
