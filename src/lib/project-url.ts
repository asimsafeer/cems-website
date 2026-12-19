import {
  DEFAULT_STATE,
  type FilterState,
  PAGE_SIZE,
  SORT_KEYS,
  type SortKey,
  VIEW_KEYS,
  type ViewKey,
} from './project-filters'

/**
 * The explorer lives in the address bar: ?q=&biz=&sector=&region=&year=&doc=&sort=&view=&show=
 * Lists are comma separated. Anything that is not valid for THIS data is ignored, never an error.
 */

export type ValidValues = {
  biz: ReadonlySet<string>
  sector: ReadonlySet<string>
  region: ReadonlySet<string>
  years: ReadonlySet<number>
}

type ParamSource = { get(name: string): string | null }

export const MAX_QUERY_LENGTH = 100
export const MAX_SHOW = 2000

const list = (raw: string | null, valid: ReadonlySet<string>): string[] => {
  if (!raw) return []
  const seen = new Set<string>()
  for (const part of raw.split(',')) {
    const key = part.trim()
    if (key && valid.has(key)) seen.add(key)
  }
  return [...seen]
}

export function parseProjectUrl(params: ParamSource, valid: ValidValues): FilterState {
  const year = Number(params.get('year'))
  const sort = params.get('sort')
  const view = params.get('view')
  const show = Number.parseInt(params.get('show') ?? '', 10)
  return {
    q: (params.get('q') ?? '').slice(0, MAX_QUERY_LENGTH).trim(),
    biz: list(params.get('biz'), valid.biz),
    sector: list(params.get('sector'), valid.sector),
    region: list(params.get('region'), valid.region),
    year: Number.isInteger(year) && valid.years.has(year) ? year : null,
    doc: params.get('doc') === '1',
    sort: SORT_KEYS.includes(sort as SortKey) ? (sort as SortKey) : DEFAULT_STATE.sort,
    view: VIEW_KEYS.includes(view as ViewKey) ? (view as ViewKey) : DEFAULT_STATE.view,
    show:
      Number.isFinite(show) && show > 0 ? Math.min(Math.max(show, PAGE_SIZE), MAX_SHOW) : PAGE_SIZE,
  }
}

/** The query string for a state (no leading "?"), leaving out everything that is the default. */
export function serialiseProjectUrl(state: FilterState): string {
  const params = new URLSearchParams()
  const q = state.q.trim()
  if (q) params.set('q', q.slice(0, MAX_QUERY_LENGTH))
  if (state.biz.length) params.set('biz', [...state.biz].sort().join(','))
  if (state.sector.length) params.set('sector', [...state.sector].sort().join(','))
  if (state.region.length) params.set('region', [...state.region].sort().join(','))
  if (state.year !== null) params.set('year', String(state.year))
  if (state.doc) params.set('doc', '1')
  if (state.sort !== DEFAULT_STATE.sort) params.set('sort', state.sort)
  if (state.view !== DEFAULT_STATE.view) params.set('view', state.view)
  if (state.show > PAGE_SIZE) params.set('show', String(state.show))
  // Commas stay readable in the address bar.
  return params.toString().replaceAll('%2C', ',')
}

/** A link to the explorer with some filters set (portfolio buttons, "See all {business} projects"). */
export function explorerHref(partial: Partial<FilterState>): string {
  const query = serialiseProjectUrl({ ...DEFAULT_STATE, ...partial })
  return `/projects${query ? `?${query}` : ''}#explore`
}
