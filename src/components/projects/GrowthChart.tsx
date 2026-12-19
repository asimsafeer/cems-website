'use client'

import type { BusinessOption } from '@/lib/pages/projects'
import { type Growth, shortYear } from '@/lib/project-growth'
import { percentOf } from '@/lib/numbers'

import { PROJECT_LABELS } from './labels'
import { type ValidLists, useProjectState } from './useProjectState'

/**
 * Projects per start year, stacked by business. Every bar is a button: it sets `year` in the address,
 * which filters the explorer. The label is four digits when there is room and two when there is not
 * (a CSS container query, so it follows the real width without a resize listener).
 */
type ViewProps = {
  chart: Growth
  businesses: BusinessOption[]
  selected: number | null
  onSelect?: (year: number | null) => void
}

export function GrowthChart({
  chart,
  businesses,
  valid,
}: {
  chart: Growth
  businesses: BusinessOption[]
  valid: ValidLists
}) {
  const { state, update } = useProjectState(valid)
  return (
    <GrowthChartView
      businesses={businesses}
      chart={chart}
      selected={state.year}
      onSelect={(year) => update({ year })}
    />
  )
}

/** The chart itself. The server renders it too (nothing selected) while the address is not yet readable. */
export function GrowthChartView({
  chart,
  businesses,
  selected: selectedYear,
  onSelect,
}: ViewProps) {
  if (chart.years.length === 0) return null

  return (
    <div className="years" role="group" aria-label={PROJECT_LABELS.chartLabel}>
      <div className="years__bars">
        {chart.years.map((row) => {
          const selected = selectedYear === row.year
          const parts = businesses
            .filter((business) => (row.byBusiness[business.key] ?? 0) > 0)
            .map((business) => `${business.shortName} ${row.byBusiness[business.key]}`)
          const description =
            row.total === 0
              ? `${row.year}: no projects`
              : `${row.year}: ${row.total} ${row.total === 1 ? 'project' : 'projects'}. ${parts.join(', ')}`
          return (
            <button
              key={row.year}
              aria-pressed={selected}
              className="yr"
              disabled={row.total === 0}
              type="button"
              onClick={onSelect ? () => onSelect(selected ? null : row.year) : undefined}
            >
              <span className="sr-only">{description}</span>
              <span className="yr__count" aria-hidden="true">
                {row.total > 0 ? row.total : ''}
              </span>
              <span className="yr__plot" aria-hidden="true">
                <span
                  className="yr__stack"
                  style={{ height: `${percentOf(row.total, chart.max)}%` }}
                >
                  {businesses.map((business) => {
                    const count = row.byBusiness[business.key] ?? 0
                    return count > 0 ? (
                      <i key={business.key} data-biz={business.key} style={{ flexGrow: count }} />
                    ) : null
                  })}
                </span>
              </span>
              <span className="yr__label" aria-hidden="true">
                <span className="yr__full">{row.year}</span>
                <span className="yr__short">{shortYear(row.year)}</span>
              </span>
            </button>
          )
        })}
      </div>
      <ul className="years__key" aria-hidden="true">
        {businesses.map((business) => (
          <li key={business.key} data-biz={business.key}>
            {business.shortName}
          </li>
        ))}
      </ul>
    </div>
  )
}
