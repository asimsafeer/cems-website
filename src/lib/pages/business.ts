import { unstable_cache } from 'next/cache'
import { getPayload } from 'payload'

import config from '@payload-config'

import { formatKw, mapStats, sumKw } from '@/lib/businessTotals'
import { lexicalToText } from '@/lib/contentRules'
import { type FigureView, resolveFigure, splitDisplay, statMap } from '@/lib/figures'
import { type GanttScale, ganttScale, tickPositions } from '@/lib/gantt'
import type { MapDistrict, MapFacet, MapLocation } from '@/lib/map'
import type { SolarConfig } from '@/lib/solar'
import { solarDefaults as d } from '@/lib/solarDefaults'

import { PROVINCE_LABELS, type SdgContributionView, mapDistricts } from './about'
import {
  type LinkView,
  type MediaView,
  type SectionView,
  type SeoView,
  businessView,
  fillTokens,
  linkView,
  mediaView,
  populated,
  sdgView,
  seoView,
} from './shared'

export const BUSINESS_PAGE_KINDS = ['energy', 'mep', 'om'] as const
export type BusinessPageKind = (typeof BUSINESS_PAGE_KINDS)[number]

export const BUSINESS_TAGS = [
  'collection_businesses',
  'collection_media',
  'collection_locations',
  'collection_districts',
  'collection_milestones',
  'collection_people',
  'collection_projects',
  'collection_clients',
  'collection_sdgs',
  'global_stats',
  'global_solar-estimator',
]

type Maybe<T> = T | null | undefined

export type NavItem = { id: string; label: string }
/** A card for another business. Only what the card shows: nothing else leaves the server. */
export type OtherBusiness = {
  id: number
  slug: string
  name: string
  href: string
  logoOnDark: MediaView | null
  subtitle: string
}
export type ServiceView = {
  key: string
  icon: string
  name: string
  short: string
  description: string
  figure: FigureView | null
  delivers: string[]
  examples: string[]
}
export type StepView = { title: string; text: string; bullets: string[]; example: string }
export type FlagBar = { label: string; value: number; note: string }
export type FlagCard = {
  key: string
  type: string
  meta: string[]
  title: string
  figure: FigureView | null
  description: string
  points: string[]
  href: string | null
}
export type OwnSiteView = {
  name: string
  where: string
  kw: number | null
  type: string
  description: string
  photos: MediaView[]
}
export type GalleryItemView = {
  name: string
  where: string
  image: MediaView
  sector: string
  scope: string
  description: string
  points: string[]
}
export type MilestoneItem = {
  id: number
  year: string
  title: string
  text: string
  tag: string
  major: boolean
  held: number | null
}
export type PersonView = {
  id: number
  name: string
  title: string
  bio: string
  initials: string
  photo: MediaView | null
  isHead: boolean
}
export type StoryYear = { year: number; held: number; of: number; heading: string; text: string }
export type ContractView = {
  key: string
  name: string
  scope: string
  won: string
  renewed: string
  term: string
  pill2020: string
  pill2026: string
}
export type GanttRowView = {
  label: string
  barText: string
  scope: string
  points: string[]
  start: string
  end: string
}
export type StationView = { name: string; endStation: boolean; depot: string; facts: string[] }

export type BusinessPageData = {
  kind: BusinessPageKind
  slug: string
  name: string
  shortName: string
  seo: SeoView
  logo: MediaView | null
  logoOnDark: MediaView | null
  hero: {
    titleLine1: string
    titleLine2: string
    lead: string
    primary: LinkView | null
    secondary: LinkView | null
    figures: FigureView[]
  }
  services: { section: SectionView; items: ServiceView[] } | null
  nav: NavItem[]
  overview: {
    section: SectionView
    intro: string
    body: string[]
    partners: { name: string; logo: MediaView | null }[]
    serve: { icon: string; title: string; text: string }[]
  } | null
  approach: { section: SectionView; steps: StepView[] } | null
  flagship: {
    section: SectionView
    eyebrow: string
    title: string
    lead: string
    figures: FigureView[]
    barsHeading: string
    barsHint: string
    bars: FlagBar[]
    unit: string
    decimals: number
    cards: FlagCard[]
    viewAll: LinkView
  } | null
  media: {
    kind: 'own' | 'gallery'
    id: string
    section: SectionView
    sites: OwnSiteView[]
    gallery: GalleryItemView[]
    totals: FigureView[]
  } | null
  map: {
    section: SectionView
    districts: MapDistrict[]
    locations: MapLocation[]
    facets: MapFacet[]
    stats: { value: string; label: string }[]
    outsideLabel: string
    serviceKeys: string[]
  } | null
  journey: { section: SectionView; items: MilestoneItem[] } | null
  impact: {
    section: SectionView
    figures: FigureView[]
    contributions: SdgContributionView[]
  } | null
  team: { section: SectionView; head: PersonView | null; members: PersonView[] } | null
  estimator: {
    id: string
    eyebrow: string
    heading: string
    lead: string
    ctaLabel: string
    config: SolarConfig
    presets: { key: string; label: string; monthlyKwh: number; isDefault: boolean }[]
    covers: { label: string; fraction: number; isDefault: boolean }[]
    slider: { min: number; max: number; step: number }
    note: string
  } | null
  om: {
    story: { section: SectionView; years: StoryYear[]; contracts: ContractView[] } | null
    road: { section: SectionView; stops: MilestoneItem[] } | null
    gantt: {
      rows: GanttRowView[]
      ticks: { year: number; left: number }[]
      scale: GanttScale
    } | null
    route: {
      section: SectionView
      stations: StationView[]
      info: { heading: string; subheading: string; facts: string[] }
      stats: { value: string; label: string }[]
    } | null
  } | null
  others: { section: SectionView; items: OtherBusiness[] }
  cta: { heading: string; text: string; button: LinkView } | null
}

const text = (value: Maybe<string>): string => value?.trim() ?? ''
const list = (rows: Maybe<{ text?: Maybe<string> }[]>): string[] =>
  (rows ?? []).map((row) => text(row.text)).filter(Boolean)

const WORDS = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten']
const numberWord = (n: number): string => WORDS[n] ?? String(n)

/** Section heading group. `navLabel` is the short pill in the "On this page" row. */
function section(
  value: Maybe<{ eyebrow?: Maybe<string>; heading?: Maybe<string>; lead?: Maybe<string> }>,
): SectionView {
  return { eyebrow: text(value?.eyebrow), heading: text(value?.heading), lead: text(value?.lead) }
}
const navLabelOf = (
  value: Maybe<{ navLabel?: Maybe<string>; eyebrow?: Maybe<string>; heading?: Maybe<string> }>,
): string => text(value?.navLabel) || text(value?.eyebrow) || text(value?.heading)

const INITIAL_SKIP = new Set(['engr', 'dr', 'ms', 'mr', 'mrs'])
function initials(name: string): string {
  const parts = name.split(/\s+/).filter((part) => part && !INITIAL_SKIP.has(part.toLowerCase()))
  const letters = (parts.length > 1 ? [parts[0], parts[parts.length - 1]] : parts).map(
    (part) => part?.[0] ?? '',
  )
  return letters.join('').toUpperCase() || name.slice(0, 1).toUpperCase()
}

type FigureRow = Maybe<{
  stat?: Maybe<string>
  value?: Maybe<string>
  suffix?: Maybe<string>
  label?: Maybe<string>
}>

/** A figure typed on the page, or taken from the Stats global by key (the caption stays local). */
export function figureRow(
  row: FigureRow,
  stats: ReturnType<typeof statMap>,
  key: string,
): FigureView | null {
  if (!row) return null
  if (row.stat) return resolveFigure({ stat: row.stat, label: row.label }, stats)
  const value = text(row.value)
  if (!value) return null
  const suffix = text(row.suffix)
  const display = `${value}${suffix}`
  const split = splitDisplay(display)
  return {
    key,
    display,
    value: split.value,
    suffix: split.suffix,
    label: text(row.label),
  }
}

/**
 * Whether an image may be shown. An image still marked "needs clearing" is blocked on the live site;
 * on a preview or in draft mode it shows, and the build prints a warning so it is not forgotten.
 */
export function mayShow(media: MediaView | null, allowUnclear: boolean, where: string): boolean {
  if (!media) return false
  if (media.rights !== 'needs-clearing') return true
  if (!allowUnclear) return false
  console.warn(`Image ${media.url} (${where}) still needs its rights cleared.`)
  return true
}

const unclearedAllowed = (draft: boolean): boolean =>
  draft || process.env.VERCEL_ENV === 'preview' || process.env.NODE_ENV !== 'production'

type LocationDoc = {
  id: number
  name: string
  province?: Maybe<string>
  abroad?: Maybe<boolean>
  country?: Maybe<string>
  districts?: unknown[] | null
}

const PROVINCE_ORDER = ['kp', 'pj', 'bl', 'sd', 'ajk', 'gb', 'ict']

export function buildBusinessMap(args: {
  districtDocs: Parameters<typeof mapDistricts>[0]
  types: { key: string; label: string; colour?: Maybe<string> }[]
  sites: {
    location: unknown
    label?: Maybe<string>
    items?: { type: string; text: string }[] | null
  }[]
  codeById: ReadonlyMap<number, string>
  extraStats: { value: string; label: string }[]
  section: SectionView
}): NonNullable<BusinessPageData['map']> | null {
  const districts = mapDistricts(args.districtDocs)
  const known = new Set(districts.map((d) => d.id))
  const locations: MapLocation[] = []

  for (const site of args.sites) {
    const location = populated<LocationDoc>(site.location)
    if (!location) continue
    const districtIds = (location.districts ?? [])
      .map((d) => populated<{ code: string }>(d)?.code ?? args.codeById.get(d as number))
      .filter((code): code is string => Boolean(code))
    for (const code of districtIds) {
      // A missing outline fails the build, not the browser.
      if (!known.has(code))
        throw new Error(`Map place "${location.name}" names unknown district "${code}".`)
    }
    const items = (site.items ?? []).map((item) => ({ type: item.type, text: item.text }))
    const types = [...new Set(items.map((item) => item.type))]
    const province = location.province ?? undefined
    locations.push({
      id: String(location.id),
      name: text(site.label) || location.name,
      groups: types,
      tags: { type: types, province: province ? [province] : [] },
      province,
      abroad: Boolean(location.abroad),
      country: text(location.country) || undefined,
      place: location.abroad ? text(location.country) : province ? PROVINCE_LABELS[province] : '',
      districtIds,
      highlights: [],
      items,
    })
  }
  if (locations.length === 0) return null

  const local = locations.filter((l) => !l.abroad)
  const provincesUsed = PROVINCE_ORDER.filter((key) => local.some((l) => l.province === key))
  const usedTypes = new Set(locations.flatMap((l) => l.groups))
  const facets: MapFacet[] = [
    {
      id: 'type',
      label: 'Filter the map by type of work',
      allLabel: 'All work',
      options: args.types
        .filter((t) => usedTypes.has(t.key))
        .map((t) => ({ key: t.key, label: t.label, colour: text(t.colour) || undefined })),
    },
    {
      id: 'province',
      label: 'Filter the map by province',
      allLabel: 'All provinces',
      options: provincesUsed.map((key) => ({ key, label: PROVINCE_LABELS[key] ?? key })),
    },
  ].filter((facet) => facet.options.length > 1 || (facet.id === 'type' && facet.options.length > 0))

  const counts = mapStats(
    locations.map((l) => ({
      abroad: Boolean(l.abroad),
      province: l.province,
      districtIds: l.districtIds,
    })),
  )
  const territory = local.some((l) => l.province === 'ict')
  const stats = [
    { value: String(counts.districts), label: 'districts' },
    {
      value: String(counts.provinces),
      label: territory ? 'provinces and territories' : 'provinces',
    },
    ...(counts.abroad > 0 ? [{ value: String(counts.abroad), label: 'countries abroad' }] : []),
    ...args.extraStats,
  ]
  const heading = fillTokens(args.section.heading, {
    districts: counts.districts,
    provinces: counts.provinces,
    abroad: numberWord(counts.abroad),
  })

  return {
    section: { ...args.section, heading },
    districts,
    // Places abroad are in the list too: the map draws only those that have a district.
    locations,
    facets,
    stats,
    outsideLabel: '',
    serviceKeys: args.types.map((t) => t.key),
  }
}

async function loadBusinessPage(slug: string, draft: boolean): Promise<BusinessPageData | null> {
  const payload = await getPayload({ config })
  const access = { draft, overrideAccess: draft } as const
  const allowUnclear = unclearedAllowed(draft)

  const found = await payload.find({
    collection: 'businesses',
    depth: 2,
    limit: 1,
    pagination: false,
    where: { kind: { equals: slug } },
    ...access,
  })
  const b = found.docs[0]
  if (!b || !(BUSINESS_PAGE_KINDS as readonly string[]).includes(b.kind)) return null
  const kind = b.kind as BusinessPageKind

  const [stats, solar, all, districtDocs] = await Promise.all([
    payload.findGlobal({ slug: 'stats', depth: 0 }),
    kind === 'energy'
      ? payload.findGlobal({ slug: 'solar-estimator', depth: 0 })
      : Promise.resolve(null),
    payload.find({
      collection: 'businesses',
      depth: 1,
      limit: 20,
      pagination: false,
      sort: 'order',
      ...access,
    }),
    b.map?.sites?.length
      ? payload.find({
          collection: 'districts',
          depth: 0,
          limit: 500,
          pagination: false,
          sort: 'name',
        })
      : Promise.resolve({ docs: [] }),
  ])
  const figures = statMap(stats.items)
  const show = (value: unknown, where: string): MediaView | null => {
    const view = mediaView(value)
    return mayShow(view, allowUnclear, where) ? view : null
  }

  const copy = b.copy ?? {}
  const logo = mediaView(b.logoLight)
  const self = businessView(b)

  // ---- hero ---------------------------------------------------------------------------------
  const hero = {
    titleLine1: text(b.hero?.titleLine1),
    titleLine2: text(b.hero?.titleLine2),
    lead: text(b.hero?.lead),
    primary: linkView(b.hero?.primaryButton),
    secondary: linkView(b.hero?.secondaryButton),
    figures: (b.hero?.figs ?? [])
      .map((row, i) => figureRow(row, figures, `hero-${i}`))
      .filter((f): f is FigureView => f !== null),
  }

  // ---- overview -----------------------------------------------------------------------------
  const overviewDoc = b.overview
  const overview =
    overviewDoc &&
    (text(overviewDoc.intro) || overviewDoc.serve?.length || overviewDoc.body?.length)
      ? {
          section: section(copy.overview),
          intro: text(overviewDoc.intro),
          body: list(overviewDoc.body),
          partners: (overviewDoc.partners ?? [])
            .map((row) => {
              const client = populated<{ name: string; logo?: unknown; showInBanner?: boolean }>(
                row.client,
              )
              const name = client?.name ?? text(row.name)
              // A logo is shown only where permission is recorded (the same switch as the Home banner).
              const clientLogo =
                client?.showInBanner === true ? show(client.logo, `${slug} partner ${name}`) : null
              return name ? { name, logo: clientLogo } : null
            })
            .filter((p): p is { name: string; logo: MediaView | null } => p !== null),
          serve: (overviewDoc.serve ?? []).map((row) => ({
            icon: row.icon,
            title: row.title,
            text: row.text,
          })),
        }
      : null

  // ---- services -----------------------------------------------------------------------------
  const serviceItems: ServiceView[] = (b.services ?? []).map((s, i) => ({
    key: s.key,
    icon: s.icon,
    name: s.name,
    short: text(s.short),
    description: s.description,
    figure: figureRow(s.figure, figures, `service-${i}`),
    delivers: list(s.delivers),
    examples: list(s.examples),
  }))
  const services = serviceItems.length
    ? { section: section(copy.services), items: serviceItems }
    : null

  // ---- approach -----------------------------------------------------------------------------
  const stepItems: StepView[] = (b.steps ?? []).map((s) => ({
    title: s.title,
    text: s.text,
    bullets: list(s.bullets),
    example: text(s.example),
  }))
  const approach = stepItems.length ? { section: section(copy.approach), steps: stepItems } : null

  // ---- flagship -----------------------------------------------------------------------------
  const flagFigures = (b.flag?.nums ?? [])
    .map((row, i) => figureRow(row, figures, `flag-${i}`))
    .filter((f): f is FigureView => f !== null)
  const bars: FlagBar[] = (b.flag?.bars ?? []).map((bar) => ({
    label: bar.label,
    value: Number.isFinite(bar.value) ? bar.value : 0,
    note: text(bar.note),
  }))

  const projectHref = (value: unknown): string | null => {
    const project = populated<{ slug?: string }>(value)
    return project?.slug ? `/projects/${project.slug}` : null
  }
  type ProjectDoc = {
    id: number
    slug?: string
    title: string
    client?: Maybe<string>
    place?: Maybe<string>
    year?: Maybe<number>
    yearLabel?: Maybe<string>
    figure?: Maybe<{ value?: Maybe<string>; suffix?: Maybe<string>; label?: Maybe<string> }>
    scope?: unknown
    sites?: { name: string }[] | null
  }
  const cardFromProject = (project: ProjectDoc, i: number): FlagCard => ({
    key: `project-${project.id}`,
    type: '',
    meta: [
      text(project.yearLabel) || (project.year ? String(project.year) : ''),
      text(project.client),
    ].filter(Boolean),
    title: project.title,
    figure: figureRow(project.figure, figures, `project-fig-${i}`),
    description: lexicalToText(project.scope).trim(),
    points: (project.sites ?? []).map((s) => s.name).slice(0, 12),
    href: project.slug ? `/projects/${project.slug}` : null,
  })

  let cards: FlagCard[] = (b.flagshipCards ?? []).map((card, i) => ({
    key: `card-${i}`,
    type: text(card.type),
    meta: [text(card.meta1), text(card.meta2)].filter(Boolean),
    title: card.title,
    figure: figureRow(card.figure, figures, `card-fig-${i}`),
    description: text(card.description),
    points: list(card.points),
    href: projectHref(card.project),
  }))
  // A page that already has its headline figures, bars or timeline needs no auto-filled cards.
  const curated = flagFigures.length > 0 || bars.length > 0 || (b.om?.gantt?.length ?? 0) > 0
  if (cards.length === 0 && !curated) {
    // Nothing curated: use the flagship projects picked on the business, then any flagship project
    // tagged with this business, so a page with flagship projects never shows an empty block.
    const picked = (b.flagshipProjects ?? [])
      .map((p) => populated<ProjectDoc>(p))
      .filter((p): p is ProjectDoc => p !== null)
    const projects =
      picked.length > 0
        ? picked
        : (
            await payload.find({
              collection: 'projects',
              depth: 0,
              limit: 4,
              sort: '-updatedAt',
              where: {
                and: [{ flagship: { equals: true } }, { businesses: { in: [b.id] } }],
              },
              ...access,
            })
          ).docs
    cards = projects.slice(0, 4).map((p, i) => cardFromProject(p as ProjectDoc, i))
  }
  cards = cards.slice(0, 4)

  const flagshipCopy = section(copy.flagship)
  const flagship =
    flagFigures.length || bars.length || cards.length || text(b.flag?.title)
      ? {
          section: flagshipCopy,
          eyebrow: text(b.flag?.eyebrow) || flagshipCopy.eyebrow,
          title: text(b.flag?.title),
          lead: text(b.flag?.lead),
          figures: flagFigures,
          barsHeading: text(b.flag?.barsHeading),
          barsHint: text(b.flag?.barsHint),
          bars,
          unit: b.flag?.unit ?? '',
          decimals: Math.min(Math.max(Math.round(b.flag?.decimals ?? 0), 0), 3),
          cards,
          viewAll: {
            label: text(b.viewAllLabel),
            href: `/projects?biz=${slug}`,
          },
        }
      : null

  // ---- media: own sites (Energy) or gallery (MEP, O&M) -----------------------------------------
  const ownSites: OwnSiteView[] = (b.ownSites ?? []).map((site) => ({
    name: site.name,
    where: text(site.where),
    kw: typeof site.kw === 'number' && Number.isFinite(site.kw) ? site.kw : null,
    type: text(site.type),
    description: text(site.description),
    photos: (site.photos ?? [])
      .map((p) => show(p.photo, `${slug} own site ${site.name}`))
      .filter((m): m is MediaView => m !== null),
  }))
  const galleryItems: GalleryItemView[] = (b.gallery ?? [])
    .map((item): GalleryItemView | null => {
      const image = show(item.image, `${slug} gallery ${item.name}`)
      if (!image) return null
      return {
        name: item.name,
        where: text(item.where),
        image,
        sector: text(item.sector),
        scope: text(item.scope),
        description: text(item.description),
        points: list(item.points),
      }
    })
    .filter((g): g is GalleryItemView => g !== null)
  const totals = (b.mediaTotals ?? [])
    .map((row, i): FigureView | null => {
      if (row.source === 'sumKw') {
        if (ownSites.length === 0) return null
        return figureRow(
          { value: formatKw(sumKw(ownSites)), suffix: row.suffix, label: row.label },
          figures,
          `total-${i}`,
        )
      }
      if (row.source === 'siteCount') {
        if (ownSites.length === 0) return null
        return figureRow(
          { value: String(ownSites.length), suffix: row.suffix, label: row.label },
          figures,
          `total-${i}`,
        )
      }
      return figureRow(row, figures, `total-${i}`)
    })
    .filter((f): f is FigureView => f !== null)

  const mediaKind = kind === 'energy' ? 'own' : 'gallery'
  const mediaCopy = section(copy.media)
  const media =
    (mediaKind === 'own' && ownSites.length > 0) ||
    (mediaKind === 'gallery' && galleryItems.length > 0)
      ? {
          kind: mediaKind as 'own' | 'gallery',
          id: mediaKind === 'own' ? 'own' : 'gallery',
          section: mediaCopy,
          sites: ownSites,
          gallery: galleryItems,
          totals,
        }
      : null

  // ---- map (Energy, MEP) -------------------------------------------------------------------------
  const codeById = new Map(districtDocs.docs.map((d) => [d.id, d.code]))
  const mapSection = section(copy.map)
  const map =
    kind === 'om'
      ? null
      : buildBusinessMap({
          districtDocs: districtDocs.docs,
          types: b.map?.types ?? [],
          sites: b.map?.sites ?? [],
          codeById,
          extraStats: (b.map?.extraStats ?? []).map((s) => ({ value: s.value, label: s.label })),
          section: mapSection,
        })
  const mapWithLabel = map ? { ...map, outsideLabel: text(b.map?.outsideLabel) } : null

  // ---- journey / road ---------------------------------------------------------------------------
  const milestones: MilestoneItem[] = (b.journey ?? [])
    .map((m) =>
      populated<{
        id: number
        year: string
        title: string
        text: string
        tag?: Maybe<string>
        major?: Maybe<boolean>
        sortYear: number
        sortMonth?: Maybe<number>
        contractsHeld?: Maybe<number>
      }>(m),
    )
    .filter((m): m is NonNullable<typeof m> => m !== null)
    .map((m) => ({
      id: m.id,
      year: m.year,
      title: m.title,
      text: m.text,
      tag: text(m.tag),
      major: Boolean(m.major),
      held: typeof m.contractsHeld === 'number' ? m.contractsHeld : null,
    }))
  const journeySection = section(copy.journey)
  const journey =
    kind !== 'om' && milestones.length > 0 ? { section: journeySection, items: milestones } : null

  // ---- impact -------------------------------------------------------------------------------------
  const impactFigures = (b.impact ?? [])
    .map((row, i) => figureRow(row, figures, `impact-${i}`))
    .filter((f): f is FigureView => f !== null)
  const contributions = (b.sdgs ?? [])
    .map((row): SdgContributionView | null => {
      const sdg = sdgView(row.sdg)
      return sdg ? { sdg, text: row.text, business: null } : null
    })
    .filter((c): c is SdgContributionView => c !== null)
  const impact =
    impactFigures.length || contributions.length
      ? { section: section(copy.impact), figures: impactFigures, contributions }
      : null

  // ---- team ---------------------------------------------------------------------------------------
  const personView = (value: unknown, isHead: boolean): PersonView | null => {
    const p = populated<{
      id: number
      name: string
      title?: Maybe<string>
      bio?: Maybe<string>
      photo?: unknown
      consentToPublish?: Maybe<boolean>
    }>(value)
    if (!p) return null
    return {
      id: p.id,
      name: p.name,
      title: text(p.title),
      bio: text(p.bio),
      initials: initials(p.name),
      // A photo needs the person's recorded consent.
      photo: p.consentToPublish ? show(p.photo, `person ${p.name}`) : null,
      isHead,
    }
  }
  const head = personView(b.head, true)
  const members = (b.team ?? [])
    .map((p) => personView(p, false))
    .filter((p): p is PersonView => p !== null && p.id !== head?.id)
  const team = head || members.length > 0 ? { section: section(copy.team), head, members } : null

  // ---- estimator (Energy) -----------------------------------------------------------------------
  const est = b.estimator
  const estimator =
    kind === 'energy' && solar && est?.enabled !== false && text(est?.heading)
      ? {
          id: 'estimate',
          eyebrow: text(est?.eyebrow),
          heading: text(est?.heading),
          lead: text(est?.lead),
          ctaLabel: text(est?.ctaLabel),
          // A global that was never saved has no values yet: fall back to the approved defaults.
          config: {
            yieldKwhPerKwYear: solar.yieldKwhPerKwYear ?? d.yieldKwhPerKwYear,
            panelKw: solar.panelKw ?? d.panelKw,
            areaM2PerKw: solar.areaM2PerKw ?? d.areaM2PerKw,
            co2TonnesPerKwYear: solar.co2TonnesPerKwYear ?? d.co2TonnesPerKwYear,
            treeTonnesPerYear: solar.treeTonnesPerYear ?? d.treeTonnesPerYear,
            inputMin: solar.inputMin ?? d.input.min,
            inputMax: solar.inputMax ?? d.input.max,
          },
          presets: (solar.presets?.length ? solar.presets : d.presets).map((p) => ({
            key: p.key,
            label: p.label,
            monthlyKwh: p.monthlyKwh,
            isDefault: Boolean(p.isDefault),
          })),
          covers: (solar.covers?.length ? solar.covers : d.covers).map((c) => ({
            label: c.label,
            fraction: c.fraction,
            isDefault: Boolean(c.isDefault),
          })),
          slider: {
            min: solar.sliderMin ?? d.slider.min,
            max: solar.sliderMax ?? d.slider.max,
            step: solar.sliderStep ?? d.slider.step,
          },
          note: solar.noteText ?? d.noteText,
        }
      : null

  // ---- O&M extras -------------------------------------------------------------------------------------
  let om: BusinessPageData['om'] = null
  if (kind === 'om' && b.om) {
    const years = [...(b.om.story ?? [])]
      .sort((a, c) => a.year - c.year)
      .map((s) => ({
        year: s.year,
        held: s.held,
        of: s.of,
        heading: text(s.heading),
        text: s.text,
      }))
    const contracts = (b.om.contracts ?? []).map((c) => ({
      key: c.key,
      name: c.name,
      scope: text(c.scope),
      won: text(c.won),
      renewed: text(c.renewed),
      term: text(c.term),
      pill2020: text(c.pill2020),
      pill2026: text(c.pill2026),
    }))
    const rows = (b.om.gantt ?? []).map((g) => ({
      label: g.label,
      barText: text(g.barText),
      scope: text(g.scope),
      points: list(g.points),
      start: g.start,
      end: g.end,
    }))
    const scale = ganttScale(rows)
    const stations = (b.om.stations ?? []).map((s) => ({
      name: s.name,
      endStation: Boolean(s.endStation),
      depot: text(s.depot),
      facts: list(s.facts),
    }))
    om = {
      story: years.length > 0 ? { section: section(copy.story), years, contracts } : null,
      road: milestones.length > 0 ? { section: journeySection, stops: milestones } : null,
      gantt:
        rows.length > 0 && scale
          ? {
              rows,
              ticks: tickPositions(scale),
              scale,
            }
          : null,
      route:
        stations.length > 0
          ? {
              section: mapSection,
              stations,
              info: {
                heading: text(b.om.routeInfo?.heading),
                subheading: text(b.om.routeInfo?.subheading),
                facts: list(b.om.routeInfo?.facts),
              },
              stats: (b.om.routeFacts ?? []).map((f) => ({ value: f.value, label: f.label })),
            }
          : null,
    }
  }

  // ---- other businesses (never typed; the menu subtitle is neutral, the card text may not be) -------
  const others = all.docs
    .filter((doc) => doc.id !== b.id)
    .map((doc): OtherBusiness | null => {
      const view = businessView(doc)
      return view
        ? {
            id: view.id,
            slug: view.slug,
            name: view.name,
            href: view.href,
            logoOnDark: view.logoOnDark,
            subtitle: text(doc.navSubtitle),
          }
        : null
    })
    .filter((v): v is OtherBusiness => v !== null)

  const cta =
    text(b.cta?.heading) && b.cta?.button?.label
      ? {
          heading: text(b.cta.heading),
          text: text(b.cta.text),
          button: {
            label: b.cta.button.label,
            href: withBusiness(b.cta.button.href, slug),
          },
        }
      : null

  // ---- "On this page" pills: only sections that render, in the page's own order ----------------------
  const nav: NavItem[] = (
    kind === 'om'
      ? [
          om?.story && { id: 'story', label: navLabelOf(copy.story) },
          om?.road && { id: 'journey', label: navLabelOf(copy.journey) },
          overview && { id: 'overview', label: navLabelOf(copy.overview) },
          services && { id: 'services', label: navLabelOf(copy.services) },
          approach && { id: 'approach', label: navLabelOf(copy.approach) },
          flagship && { id: 'flagship', label: navLabelOf(copy.flagship) },
          media && { id: 'gallery', label: navLabelOf(copy.media) },
          om?.route && { id: 'where', label: navLabelOf(copy.map) },
          impact && { id: 'impact', label: navLabelOf(copy.impact) },
          team && { id: 'team', label: navLabelOf(copy.team) },
        ]
      : [
          overview && { id: 'overview', label: navLabelOf(copy.overview) },
          services && { id: 'services', label: navLabelOf(copy.services) },
          approach && { id: 'approach', label: navLabelOf(copy.approach) },
          flagship && { id: 'flagship', label: navLabelOf(copy.flagship) },
          media && { id: media.id, label: navLabelOf(copy.media) },
          mapWithLabel && { id: 'where', label: navLabelOf(copy.map) },
          journey && { id: 'journey', label: navLabelOf(copy.journey) },
          impact && { id: 'impact', label: navLabelOf(copy.impact) },
          team && { id: 'team', label: navLabelOf(copy.team) },
          estimator && { id: 'estimate', label: estimator.eyebrow || estimator.heading },
        ]
  ).filter((item): item is NavItem => Boolean(item && item.label))

  return {
    kind,
    slug,
    name: b.name,
    shortName: b.shortName,
    seo: seoView(b.meta),
    logo,
    logoOnDark: self?.logoOnDark ?? logo,
    hero,
    services,
    nav,
    overview,
    approach,
    flagship,
    media,
    map: mapWithLabel,
    journey,
    impact,
    team,
    estimator,
    om,
    others: { section: section(copy.others), items: others },
    cta,
  }
}

/** The enquiry form is told which business the visitor came from. */
function withBusiness(href: Maybe<string>, slug: string): string {
  const target = text(href) || '/contact'
  if (target !== '/contact') return target
  return `/contact?business=${slug}`
}

const cached = unstable_cache((slug: string) => loadBusinessPage(slug, false), ['page-business'], {
  tags: BUSINESS_TAGS,
})

/** The data for one business page, or null when the slug is not one of the three template pages. */
export const getBusinessPage = (slug: string, draft = false): Promise<BusinessPageData | null> =>
  draft ? loadBusinessPage(slug, true) : cached(slug)
