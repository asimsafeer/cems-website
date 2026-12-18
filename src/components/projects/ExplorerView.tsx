import type { ReactNode } from 'react'

import {
  type FacetCounts,
  type FilterState,
  PAGE_SIZE,
  type ProjectListItem,
  type SortKey,
  type ViewKey,
  SORT_KEYS,
  hasActiveFilters,
} from '@/lib/project-filters'

import { PROJECT_LABELS, SORT_LABELS, countLine, describeFilters, showMoreLabel } from './labels'
import { type ProjectLabels, ProjectGrid, ProjectTable } from './ProjectCard'

export type ExplorerOption = { key: string; label: string }

export type ExplorerHandlers = {
  query: (value: string) => void
  toggle: (group: 'biz' | 'sector' | 'region', key: string) => void
  clearYear: () => void
  toggleDoc: () => void
  sort: (sort: SortKey) => void
  view: (view: ViewKey) => void
  clear: () => void
  more: () => void
}

export type ExplorerViewProps = {
  state: FilterState
  /** The whole sorted result list; the view shows the first `state.show`. */
  results: ProjectListItem[]
  total: number
  counts: FacetCounts
  businesses: ExplorerOption[]
  sectors: ExplorerOption[]
  regions: ExplorerOption[]
  labels: ProjectLabels
  hasDocuments: boolean
  queryValue: string
  on?: ExplorerHandlers
  /** The live-region node, supplied by the client wrapper. */
  live?: ReactNode
}

function Chips({
  label,
  group,
  options,
  selected,
  counts,
  on,
}: {
  label: string
  group: 'biz' | 'sector' | 'region'
  options: ExplorerOption[]
  selected: string[]
  counts: Record<string, number>
  on?: ExplorerHandlers
}) {
  if (options.length === 0) return null
  return (
    <fieldset className="xp__group">
      <legend>{label}</legend>
      <div className="xp__chips">
        {options.map((option) => {
          const pressed = selected.includes(option.key)
          const count = counts[option.key] ?? 0
          return (
            <button
              key={option.key}
              aria-pressed={pressed}
              className="chip"
              data-biz={group === 'biz' ? option.key : undefined}
              disabled={count === 0 && !pressed}
              type="button"
              onClick={on ? () => on.toggle(group, option.key) : undefined}
            >
              {option.label} <small>{count}</small>
            </button>
          )
        })}
      </div>
    </fieldset>
  )
}

/**
 * The explorer without any state of its own: controls, count line, results, "show more". The server
 * renders it (default state, first 12 projects, no handlers) as the page's fallback and the client
 * wrapper renders the same markup with handlers, so nothing moves when the page hydrates.
 */
export function ExplorerView(props: ExplorerViewProps) {
  const { state, results, total, counts, labels, on } = props
  const visible = results.slice(0, Math.max(PAGE_SIZE, state.show))
  const remaining = results.length - visible.length
  const active = hasActiveFilters(state)
  const regionNames = Object.fromEntries(props.regions.map((o) => [o.key, o.label]))
  const summary = describeFilters(state, {
    business: labels.businessNames,
    sector: labels.sectorLabels,
    region: regionNames,
  })

  return (
    <div className="xp" data-interactive={on ? 'true' : 'false'}>
      <noscript>
        <style>{'.xp__controls,.xp__more{display:none}'}</style>
        <p className="xp__nojs">{PROJECT_LABELS.noJs}</p>
      </noscript>
      <div className="xp__controls">
        <div className="xp__search">
          <label className="sr-only" htmlFor="xp-search">
            {PROJECT_LABELS.search}
          </label>
          <input
            autoComplete="off"
            enterKeyHint="search"
            id="xp-search"
            maxLength={100}
            placeholder={PROJECT_LABELS.searchHint}
            readOnly={!on}
            spellCheck={false}
            type="search"
            value={props.queryValue}
            onChange={on ? (event) => on.query(event.target.value) : undefined}
          />
        </div>
        <Chips
          counts={counts.biz}
          group="biz"
          label={PROJECT_LABELS.business}
          on={on}
          options={props.businesses}
          selected={state.biz}
        />
        <Chips
          counts={counts.sector}
          group="sector"
          label={PROJECT_LABELS.sector}
          on={on}
          options={props.sectors}
          selected={state.sector}
        />
        <Chips
          counts={counts.region}
          group="region"
          label={PROJECT_LABELS.region}
          on={on}
          options={props.regions}
          selected={state.region}
        />
        <div className="xp__row">
          {props.hasDocuments ? (
            <button
              aria-pressed={state.doc}
              className="chip chip--doc"
              disabled={counts.doc === 0 && !state.doc}
              type="button"
              onClick={on?.toggleDoc}
            >
              {PROJECT_LABELS.withDocument} <small>{counts.doc}</small>
            </button>
          ) : null}
          {state.year !== null ? (
            <button className="chip chip--year" type="button" onClick={on?.clearYear}>
              {PROJECT_LABELS.year} {state.year} <span aria-hidden="true">×</span>
              <span className="sr-only"> (remove)</span>
            </button>
          ) : null}
          {active ? (
            <button className="xp__clear" type="button" onClick={on?.clear}>
              {PROJECT_LABELS.clear}
            </button>
          ) : null}
        </div>
        <div className="xp__tools">
          <label className="xp__sort">
            <span>{PROJECT_LABELS.sort}</span>
            <select
              disabled={!on}
              value={state.sort}
              onChange={on ? (event) => on.sort(event.target.value as SortKey) : undefined}
            >
              {SORT_KEYS.map((key) => (
                <option key={key} value={key}>
                  {SORT_LABELS[key]}
                </option>
              ))}
            </select>
          </label>
          <div aria-label={PROJECT_LABELS.view} className="xp__views" role="group">
            {(['cards', 'list'] as const).map((view) => (
              <button
                key={view}
                aria-pressed={state.view === view}
                type="button"
                onClick={on ? () => on.view(view) : undefined}
              >
                {PROJECT_LABELS[view]}
              </button>
            ))}
          </div>
        </div>
      </div>

      <p className="xp__count">
        {countLine(visible.length, results.length)}
        {summary.length > 0 ? (
          <span className="xp__summary">
            {' '}
            · {PROJECT_LABELS.resultsFor} {summary.join(', ')}
          </span>
        ) : null}
        {results.length !== total ? <span className="sr-only"> (of {total} in all)</span> : null}
      </p>

      {results.length === 0 ? (
        <div className="empty xp__empty">
          <p>
            <strong>{PROJECT_LABELS.noResultsTitle}</strong> {PROJECT_LABELS.noResultsText}
          </p>
          {active ? (
            <button className="btn btn--ghost" type="button" onClick={on?.clear}>
              {PROJECT_LABELS.clear}
            </button>
          ) : null}
        </div>
      ) : state.view === 'list' ? (
        <ProjectTable items={visible} labels={labels} />
      ) : (
        <ProjectGrid items={visible} labels={labels} />
      )}

      {remaining > 0 ? (
        <div className="xp__more">
          <button className="btn btn--ghost" type="button" onClick={on?.more}>
            {showMoreLabel(remaining, PAGE_SIZE)}
          </button>
        </div>
      ) : null}
      {props.live}
    </div>
  )
}
