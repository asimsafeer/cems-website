import type { ProjectListItem } from '@/lib/project-filters'
import { buildSearchText } from '@/lib/project-search'

export const BUSINESS_ORDER = ['energy', 'mep', 'om', 'hospitality', 'poultry']
const BUSINESS_NAMES: Record<string, string> = {
  energy: 'CEMS Energy',
  mep: 'CEMS MEP',
  om: 'CEMS O&M',
  hospitality: 'Florid Hotel',
  poultry: 'CEMS Poultry',
}

type Partial_ = Partial<ProjectListItem> & { title: string; scope?: string; sites?: string[] }

/** A project as the loader would build it, with its search text. */
export function project(id: number, input: Partial_): ProjectListItem {
  const { scope = '', sites = [], ...rest } = input
  const item: ProjectListItem = {
    id,
    slug: `p-${id}`,
    client: '',
    place: '',
    regions: [],
    year: null,
    yearLabel: '',
    sector: '',
    businessKeys: ['mep'],
    flagship: false,
    figure: '',
    hasDoc: false,
    searchText: '',
    ...rest,
  }
  item.searchText = buildSearchText([
    item.title,
    item.client,
    item.place,
    item.sector.replaceAll('-', ' '),
    scope,
    ...item.businessKeys.map((key) => BUSINESS_NAMES[key]),
    ...sites,
    ...item.regions,
    item.yearLabel || item.year,
  ])
  return item
}

/** A small dataset with the awkward cases: null years, no client, shared plants, accents. */
export function fixtureProjects(): ProjectListItem[] {
  return [
    project(1, {
      title: 'Gabral Kalam Hydropower Plant',
      businessKeys: ['energy', 'mep'],
      client: 'PEDO',
      place: 'Kalam, Swat',
      regions: ['kp'],
      sector: 'hydropower',
      year: 2021,
      flagship: true,
      figure: '11.8 MW',
      scope: 'Auxiliary systems for the powerhouse.',
    }),
    project(2, {
      title: 'Daral Khwar Hydropower Plant',
      businessKeys: ['energy', 'mep'],
      client: 'PEDO',
      place: 'Bahrain, Swat',
      regions: ['kp'],
      sector: 'hydropower',
      year: 2019,
    }),
    project(3, {
      title: 'Karora Hydropower Plant',
      businessKeys: ['energy', 'mep'],
      client: 'PEDO',
      regions: ['kp'],
      sector: 'hydropower',
      year: null,
    }),
    project(4, {
      title: 'Hospital in Turbat',
      businessKeys: ['mep'],
      regions: ['bl'],
      sector: 'healthcare',
      year: null,
      hasDoc: true,
    }),
    project(5, {
      title: 'Café Zürich Residence',
      businessKeys: ['mep'],
      place: 'Peshawar',
      regions: ['kp'],
      sector: 'residential',
      year: 2022,
      yearLabel: '2022 to 2023',
    }),
    project(6, {
      title: 'Solar for 92 health and education facilities',
      businessKeys: ['energy'],
      client: 'UNHCR',
      regions: ['kp', 'bl'],
      sector: 'humanitarian',
      year: 2025,
      flagship: true,
      hasDoc: true,
      sites: ['Basic Health Unit Landi Kotal'],
    }),
    project(7, {
      title: 'Poultry farm, Naguman',
      businessKeys: ['poultry'],
      regions: ['kp'],
      sector: 'own-operations',
      year: 2024,
    }),
    project(8, {
      title: 'Aardvark Tower',
      businessKeys: ['mep'],
      regions: ['sa'],
      sector: 'commercial',
      year: 2022,
    }),
  ]
}
