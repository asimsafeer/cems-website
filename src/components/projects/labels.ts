import type { FilterState, SortKey } from '@/lib/project-filters'

/** Interface wording for the Projects page. Anything longer than a label is written by editors in the CMS. */
export const PROJECT_LABELS = {
  search: 'Search projects',
  searchHint: 'Title, client, place or sector',
  business: 'Business',
  sector: 'Sector',
  region: 'Region',
  year: 'Year',
  withDocument: 'With a work order',
  clear: 'Clear all filters',
  sort: 'Sort',
  view: 'View',
  cards: 'Cards',
  list: 'List',
  noResultsTitle: 'No projects match',
  noResultsText: 'Try fewer filters or a different word.',
  resultsFor: 'Matching',
  readFullStory: 'Read the full story',
  visit: 'Visit',
  seeAll: 'See all',
  projects: 'projects',
  noJs: 'Filtering needs JavaScript. The first projects are shown here; every project has its own page.',
  tableCaption: 'Projects',
  columns: {
    project: 'Project',
    business: 'Business',
    client: 'Client',
    place: 'Place',
    year: 'Year',
    sector: 'Sector',
  },
  flagship: 'Flagship',
  caseTabs: 'Case studies',
  download: 'Download',
  onThisPage: 'On this page',
  documentTypes: 'Document',
  chartLabel: 'Projects by start year',
  regionLabel: 'Projects by region',
  allProjects: 'All projects',
  back: 'Back to all projects',
  previousCase: 'Previous story',
  nextCase: 'Next story',
  otherProjects: 'Other projects in',
  relatedCase: 'Read the case study',
  documentsHeading: 'Documents',
  sitesHeading: 'Sites',
  photosHeading: 'Photos',
  facts: { client: 'Client', place: 'Place', year: 'Year', sector: 'Sector', regions: 'Region' },
  challenge: 'Challenge',
} as const

/** "3 projects belong to two businesses": why the counts beside the businesses add up to more than the total. */
export const sharedNote = (count: number): string =>
  `${count} ${count === 1 ? 'project belongs' : 'projects belong'} to more than one business and ${count === 1 ? 'is' : 'are'} counted under each.`

export const SORT_LABELS: Record<SortKey, string> = {
  featured: 'Featured',
  newest: 'Newest first',
  oldest: 'Oldest first',
  az: 'A to Z',
}

export const countLine = (shown: number, total: number): string =>
  total === 0
    ? 'No projects found'
    : shown === total
      ? `Showing all ${total} ${total === 1 ? 'project' : 'projects'}`
      : `Showing ${shown} of ${total} projects`

export const showMoreLabel = (remaining: number, step: number): string =>
  `Show ${Math.min(step, remaining)} more`

export const announceLine = (total: number): string =>
  total === 0
    ? 'No projects match.'
    : `${total} ${total === 1 ? 'project matches' : 'projects match'}.`

/** The active filters in words, for the line under the controls. */
export function describeFilters(
  state: Pick<FilterState, 'q' | 'biz' | 'sector' | 'region' | 'year' | 'doc'>,
  names: {
    business: Record<string, string>
    sector: Record<string, string>
    region: Record<string, string>
  },
): string[] {
  return [
    ...(state.q.trim() ? [`“${state.q.trim()}”`] : []),
    ...state.biz.map((key) => names.business[key] ?? key),
    ...state.sector.map((key) => names.sector[key] ?? key),
    ...state.region.map((key) => names.region[key] ?? key),
    ...(state.year !== null ? [String(state.year)] : []),
    ...(state.doc ? [PROJECT_LABELS.withDocument] : []),
  ]
}
