import type { DefaultTypedEditorState } from '@payloadcms/richtext-lexical'
import { unstable_cache } from 'next/cache'
import { getPayload, type Where } from 'payload'

import config from '@payload-config'

import { lexicalToText } from '@/lib/contentRules'
import { type FigureView, resolveFigure, statMap } from '@/lib/figures'
import { formatBytes, monthYear, pagesText } from '@/lib/format'
import { type ProjectListItem, relatedProjects } from '@/lib/project-filters'
import { type Growth, buildGrowth, portfolioSegments, regionCounts } from '@/lib/project-growth'
import { buildSearchText } from '@/lib/project-search'
import { explorerHref } from '@/lib/project-url'
import { PROJECT_REGIONS, PROJECT_SECTORS } from '@/lib/projectOptions'
import { capitalWord, numberWord } from '@/lib/words'

import { list, mayShow, text, unclearedAllowed } from './common'
import {
  type BusinessView,
  type LinkView,
  type MediaView,
  type SectionView,
  type SeoView,
  businessView,
  fillTokens,
  linkView,
  mediaView,
  populated,
  sectionView,
  seoView,
} from './shared'

type Maybe<T> = T | null | undefined

/** Every page here reads these; a change to any of them must refresh the page (docs/revalidation.md). */
export const PROJECT_TAGS = [
  'collection_projects',
  'collection_case-studies',
  'collection_documents',
  'collection_clients',
  'collection_businesses',
  'collection_media',
  'global_projects-page',
  'global_stats',
  'global_site-settings',
  'global_navigation',
]

const DOCUMENT_TYPES: Record<string, string> = {
  'work-order': 'Work order',
  'task-order': 'Task order',
  certificate: 'Certificate',
}

const SECTOR_LABELS = new Map(PROJECT_SECTORS.map((s) => [s.value, s.label]))
const REGION_LABELS = new Map(PROJECT_REGIONS.map((r) => [r.value, r.label]))

export type FigureText = { value: string; suffix: string; label: string }

export type DocumentView = {
  id: number
  title: string
  projectId: number | null
  projectSlug: string
  projectTitle: string
  issuer: string
  month: string
  typeLabel: string
  size: string
  pages: string
  /** Same-origin address that serves the file as a download (see the route). */
  href: string
}

export type TileGroup = { label: string; count: number; tone: 'primary' | 'dark' | 'neutral' }

export type CaseSummary = {
  slug: string
  title: string
  tabLabel: string
  business: { name: string; href: string } | null
  image: MediaView | null
  tiles: TileGroup[]
  facts: { label: string; value: string }[]
  intro: DefaultTypedEditorState | null
  figures: FigureText[]
  /** Link to the explorer with this story's businesses selected. */
  projectsHref: string
  projectsLabel: string
}

export type OptionView = { key: string; label: string }

export type BusinessOption = {
  key: string
  name: string
  shortName: string
  href: string
  logoOnDark: MediaView | null
}

export type ProjectsPageData = {
  seo: SeoView
  hero: {
    title: string
    titleAccent: string
    lead: string
    primary: LinkView | null
    secondary: LinkView | null
    figures: FigureView[]
  }
  portfolio: {
    eyebrow: string
    totalLabel: string
    note: string
    total: number
    shared: number
    segments: { business: BusinessOption; primary: number; tagged: number; href: string }[]
  }
  clients: {
    section: SectionView
    items: { id: number; name: string; logo: MediaView | null; wide: boolean }[]
  }
  cases: { section: SectionView; items: CaseSummary[] }
  explorer: {
    section: SectionView
    items: ProjectListItem[]
    businesses: BusinessOption[]
    sectors: OptionView[]
    regions: OptionView[]
    years: number[]
    /** Labels for rendering cards and rows without sending the whole option lists twice. */
    sectorLabels: Record<string, string>
    businessNames: Record<string, string>
  }
  documents: { section: SectionView; items: DocumentView[]; browseLabel: string } | null
  growth: {
    section: SectionView
    chart: Growth
    caveat: string
    regionsHeading: string
    regions: { key: string; label: string; count: number }[]
    regionMax: number
    businesses: BusinessOption[]
  }
  recognition: { heading: string; text: string; button: LinkView | null } | null
  cta: { heading: string; text: string; button: LinkView | null }
  nav: { id: string; label: string }[]
}

export type ProjectDetailData = {
  id: number
  slug: string
  title: string
  seo: SeoView
  businesses: BusinessView[]
  flagship: boolean
  client: string
  place: string
  regions: OptionView[]
  yearText: string
  sector: OptionView | null
  scope: DefaultTypedEditorState | null
  figure: FigureText | null
  sites: string[]
  photos: { media: MediaView; caption: string }[]
  documents: DocumentView[]
  caseStudy: { slug: string; title: string; tabLabel: string } | null
  others: ProjectListItem[]
  labels: { sectorLabels: Record<string, string>; businessNames: Record<string, string> }
  /** Links back to the explorer, one per filter the project can be found by. */
  explorerLinks: { label: string; href: string }[]
}

export type CaseDetailData = CaseSummary & {
  seo: SeoView
  stages: { label: string; text: string }[]
  project: { slug: string; title: string } | null
  business: { name: string; href: string; logoOnDark: MediaView | null } | null
  previous: { slug: string; title: string; tabLabel: string } | null
  next: { slug: string; title: string; tabLabel: string } | null
}

// ---- helpers --------------------------------------------------------------------------------------

const figureText = (
  value: Maybe<{ value?: Maybe<string>; suffix?: Maybe<string>; label?: Maybe<string> }>,
): FigureText | null =>
  value?.value?.trim()
    ? { value: value.value.trim(), suffix: text(value.suffix), label: text(value.label) }
    : null

const businessOption = (view: BusinessView): BusinessOption => ({
  key: view.kind,
  name: view.name,
  shortName: view.shortName,
  href: view.href,
  logoOnDark: view.logoOnDark,
})

type DocRow = {
  id: number
  title: string
  project?: unknown
  issuer?: Maybe<string>
  issuedMonth?: Maybe<string>
  type?: Maybe<string>
  pageCount?: Maybe<number>
  filesize?: Maybe<number>
  filename?: Maybe<string>
  url?: Maybe<string>
}

function documentView(doc: DocRow, projectsById: Map<number, { slug: string; title: string }>) {
  const projectId =
    typeof doc.project === 'number'
      ? doc.project
      : (populated<{ id: number }>(doc.project)?.id ?? null)
  const project = projectId === null ? undefined : projectsById.get(projectId)
  const view: DocumentView = {
    id: doc.id,
    title: doc.title,
    projectId,
    projectSlug: project?.slug ?? '',
    projectTitle: project?.title ?? '',
    issuer: text(doc.issuer),
    month: monthYear(doc.issuedMonth),
    typeLabel: DOCUMENT_TYPES[doc.type ?? ''] ?? '',
    size: formatBytes(doc.filesize),
    pages: pagesText(doc.pageCount),
    href: `/documents/${doc.id}/download`,
  }
  return view
}

/** A document may show only when it is published, redaction-checked and has a file. */
const shownDocuments = (draft: boolean): Where => ({
  and: [
    { redactionChecked: { equals: true } },
    ...(draft ? [] : [{ _status: { equals: 'published' } } as Where]),
    { filename: { exists: true } },
  ],
})

type ProjectRow = {
  id: number
  title: string
  slug?: Maybe<string>
  businesses?: unknown
  client?: Maybe<string>
  place?: Maybe<string>
  regions?: Maybe<string[]>
  year?: Maybe<number>
  yearLabel?: Maybe<string>
  sector?: Maybe<string>
  scope?: unknown
  figure?: Maybe<{ value?: Maybe<string>; suffix?: Maybe<string> }>
  flagship?: Maybe<boolean>
  sites?: Maybe<{ name?: Maybe<string> }[]>
}

/** Business ids as keys, in business order. */
function businessKeysOf(
  value: unknown,
  kindById: Map<number, string>,
  order: readonly string[],
): string[] {
  const ids = (Array.isArray(value) ? value : [value])
    .map((v) => (typeof v === 'number' ? v : populated<{ id: number }>(v)?.id))
    .filter((v): v is number => typeof v === 'number')
  const keys = ids.map((id) => kindById.get(id)).filter((k): k is string => Boolean(k))
  return [...new Set(keys)].sort((a, b) => order.indexOf(a) - order.indexOf(b))
}

function toListItem(
  row: ProjectRow,
  keys: string[],
  businessNames: Record<string, string>,
  docProjectIds: Set<number>,
): ProjectListItem {
  const regions = (row.regions ?? []).filter((r) => REGION_LABELS.has(r))
  const sector = row.sector && SECTOR_LABELS.has(row.sector) ? row.sector : ''
  const year = typeof row.year === 'number' && Number.isFinite(row.year) ? row.year : null
  const figure = row.figure?.value ? `${row.figure.value}${text(row.figure.suffix)}`.trim() : ''
  const sites = (row.sites ?? []).map((s) => text(s.name))
  return {
    id: row.id,
    slug: row.slug ?? '',
    title: row.title,
    client: text(row.client),
    place: text(row.place),
    regions,
    year,
    yearLabel: text(row.yearLabel),
    sector,
    businessKeys: keys,
    flagship: Boolean(row.flagship),
    figure,
    hasDoc: docProjectIds.has(row.id),
    searchText: buildSearchText([
      row.title,
      row.client,
      row.place,
      sector ? SECTOR_LABELS.get(sector) : '',
      row.scope ? lexicalToText(row.scope) : '',
      ...keys.map((key) => businessNames[key]),
      ...sites,
      ...regions.map((r) => REGION_LABELS.get(r)),
      text(row.yearLabel) || year,
    ]),
  }
}

/** The data every project list needs: businesses, the lean list, and which projects have a document. */
async function loadCore(draft: boolean) {
  const payload = await getPayload({ config })
  const read = { draft, overrideAccess: draft } as const
  const published: Where = draft ? {} : { _status: { equals: 'published' } }

  const [businessDocs, projectDocs, documentDocs] = await Promise.all([
    payload.find({
      collection: 'businesses',
      ...read,
      depth: 1,
      limit: 20,
      pagination: false,
      sort: 'order',
      where: published,
    }),
    payload.find({
      collection: 'projects',
      ...read,
      depth: 0,
      limit: 2000,
      pagination: false,
      where: published,
      select: {
        title: true,
        slug: true,
        businesses: true,
        client: true,
        place: true,
        regions: true,
        year: true,
        yearLabel: true,
        sector: true,
        scope: true,
        figure: true,
        flagship: true,
        sites: true,
      },
    }),
    payload.find({
      collection: 'documents',
      ...read,
      depth: 0,
      limit: 500,
      pagination: false,
      sort: 'title',
      where: shownDocuments(draft),
    }),
  ])

  const businesses = businessDocs.docs
    .map(businessView)
    .filter((b): b is BusinessView => b !== null)
  const order = businesses.map((b) => b.kind)
  const kindById = new Map(businesses.map((b) => [b.id, b.kind]))
  const businessNames = Object.fromEntries(businesses.map((b) => [b.kind, b.name]))
  const docProjectIds = new Set(
    documentDocs.docs
      .map((d) => (typeof d.project === 'number' ? d.project : null))
      .filter((id): id is number => id !== null),
  )
  const rows = projectDocs.docs as unknown as ProjectRow[]
  const items = rows
    .filter((row) => row.slug)
    .map((row) =>
      toListItem(
        row,
        businessKeysOf(row.businesses, kindById, order),
        businessNames,
        docProjectIds,
      ),
    )
    // A project with no business tag cannot be placed; the admin requires one, so this guards old drafts.
    .filter((item) => item.businessKeys.length > 0)
  const projectsById = new Map(
    rows.map((row) => [row.id, { slug: row.slug ?? '', title: row.title }]),
  )
  return {
    payload,
    read,
    published,
    businesses,
    order,
    businessNames,
    items,
    projectsById,
    documentDocs,
  }
}

function caseSummary(
  doc: Record<string, unknown>,
  show: (value: unknown, where: string) => MediaView | null,
  tokens: { name: string; kind: string }[],
): CaseSummary {
  const c = doc as {
    slug: string
    title: string
    tabLabel: string
    business?: unknown
    image?: unknown
    tiles?: Maybe<{ label: string; count: number; tone?: Maybe<string> }[]>
    facts?: Maybe<{ label: string; value: string }[]>
    intro?: DefaultTypedEditorState | null
    figures?: Maybe<{ value?: Maybe<string>; suffix?: Maybe<string>; label?: Maybe<string> }[]>
    projectFilter?: unknown
  }
  const business = businessView(c.business)
  const filter = (Array.isArray(c.projectFilter) ? c.projectFilter : [])
    .map(businessView)
    .filter((b): b is BusinessView => b !== null)
  const filterBusinesses = filter.length > 0 ? filter : business ? [business] : []
  void tokens
  return {
    slug: c.slug,
    title: c.title,
    tabLabel: c.tabLabel,
    business: business ? { name: business.name, href: business.href } : null,
    image: show(c.image, `case study ${c.title}`),
    tiles: (c.tiles ?? [])
      .filter((t) => t.count > 0)
      .map((t) => ({
        label: t.label,
        count: Math.floor(t.count),
        tone: t.tone === 'dark' || t.tone === 'neutral' ? t.tone : 'primary',
      })),
    facts: (c.facts ?? []).map((f) => ({ label: text(f.label), value: text(f.value) })),
    intro: c.intro ?? null,
    figures: (c.figures ?? []).map(figureText).filter((f): f is FigureText => f !== null),
    projectsHref: explorerHref({ biz: filterBusinesses.map((b) => b.kind) }),
    projectsLabel: filterBusinesses.map((b) => b.shortName).join(' and '),
  }
}

// ---- the Projects page -----------------------------------------------------------------------------

async function loadProjectsPage(draft: boolean): Promise<ProjectsPageData> {
  const core = await loadCore(draft)
  const { payload, read, published, businesses, order, items } = core
  const allowUnclear = unclearedAllowed(draft)
  const show = (value: unknown, where: string): MediaView | null => {
    const view = mediaView(value)
    return mayShow(view, allowUnclear, where) ? view : null
  }

  const [page, stats, clientDocs, caseDocs] = await Promise.all([
    payload.findGlobal({ slug: 'projects-page', ...read, depth: 1 }),
    payload.findGlobal({ slug: 'stats', depth: 0 }),
    payload.find({
      collection: 'clients',
      depth: 1,
      limit: 200,
      pagination: false,
      sort: 'order',
      where: { showInBanner: { equals: true } },
    }),
    payload.find({
      collection: 'case-studies',
      ...read,
      depth: 2,
      limit: 20,
      pagination: false,
      sort: 'order',
      where: published,
    }),
  ])

  const figures = statMap(stats.items)
  const countriesStat = (stats.items ?? []).find((item) => item.key === 'countries')
  const countries = typeof countriesStat?.value === 'number' ? countriesStat.value : 0

  const businessOptions = businesses.map(businessOption)
  const businessNames = Object.fromEntries(businesses.map((b) => [b.kind, b.name]))
  const sectorsUsed = new Set(items.map((i) => i.sector).filter(Boolean))
  const regionsUsed = new Set(items.flatMap((i) => i.regions))
  const years = [...new Set(items.map((i) => i.year).filter((y): y is number => y !== null))].sort(
    (a, b) => a - b,
  )

  const segments = portfolioSegments(items, order)
  const chart = buildGrowth(items, order)
  const regionRows = regionCounts(
    items,
    PROJECT_REGIONS.map((r) => r.value),
  )
  const tokens = {
    total: items.length,
    missing: chart.missing,
    years: chart.years.length,
    YearsWord: capitalWord(chart.years.length),
    yearsWord: numberWord(chart.years.length),
    countries,
    countriesWord: numberWord(countries),
  }
  const fill = (value: Maybe<string>) => fillTokens(text(value), tokens)
  const fillSection = (value: Parameters<typeof sectionView>[0]): SectionView => {
    const view = sectionView(value)
    return { eyebrow: fill(view.eyebrow), heading: fill(view.heading), lead: fill(view.lead) }
  }

  const documents = core.documentDocs.docs
    .map((doc) => documentView(doc as unknown as DocRow, core.projectsById))
    .filter((doc) => doc.projectSlug)
  const documentsSection = fillSection(page.documents)

  const sectionFor = (id: string, view: SectionView) =>
    view.eyebrow || view.heading ? { id, label: view.eyebrow || view.heading } : null
  const casesSection = fillSection(page.caseStudies)
  const explorerSection = fillSection(page.explorer)
  const growthSection = fillSection(page.growth)
  const cases = caseDocs.docs.map((doc) =>
    caseSummary(doc as unknown as Record<string, unknown>, show, []),
  )

  return {
    seo: seoView(page.meta),
    hero: {
      title: text(page.hero?.title),
      titleAccent: text(page.hero?.titleAccent),
      lead: text(page.hero?.lead),
      primary: linkView(page.hero?.primaryButton),
      secondary: linkView(page.hero?.secondaryButton),
      figures: (page.figures ?? [])
        .map((row) => resolveFigure(row.figure, figures))
        .filter((f): f is FigureView => f !== null),
    },
    portfolio: {
      eyebrow: text(page.portfolio?.eyebrow),
      totalLabel: fill(page.portfolio?.totalLabel),
      note: fill(page.portfolio?.note),
      total: segments.total,
      shared: segments.shared,
      segments: businessOptions.map((business) => ({
        business,
        primary: segments.primary[business.key] ?? 0,
        tagged: segments.tagged[business.key] ?? 0,
        href: explorerHref({ biz: [business.key] }),
      })),
    },
    clients: {
      section: fillSection(page.clients),
      items: clientDocs.docs.map((c) => ({
        id: c.id,
        name: c.name,
        logo: c.wordmarkOnly ? null : mediaView(c.logo),
        wide: Boolean(c.wide),
      })),
    },
    cases: { section: casesSection, items: cases },
    explorer: {
      section: explorerSection,
      items,
      businesses: businessOptions,
      sectors: PROJECT_SECTORS.filter((s) => sectorsUsed.has(s.value)).map((s) => ({
        key: s.value,
        label: s.label,
      })),
      regions: PROJECT_REGIONS.filter((r) => regionsUsed.has(r.value)).map((r) => ({
        key: r.value,
        label: r.label,
      })),
      years,
      sectorLabels: Object.fromEntries(PROJECT_SECTORS.map((s) => [s.value, s.label])),
      businessNames,
    },
    documents:
      documents.length > 0
        ? {
            section: documentsSection,
            items: documents,
            browseLabel: text(page.documents?.browseLabel),
          }
        : null,
    growth: {
      section: growthSection,
      chart,
      caveat: chart.missing > 0 ? fill(page.growthCaveat) : '',
      regionsHeading: text(page.growth?.regionsHeading),
      regions: regionRows.rows.map((row) => ({
        key: row.key,
        label: REGION_LABELS.get(row.key) ?? row.key,
        count: row.count,
      })),
      regionMax: regionRows.max,
      businesses: businessOptions,
    },
    recognition:
      page.recognition?.heading || page.recognition?.lead
        ? {
            heading: text(page.recognition?.heading),
            text: text(page.recognition?.lead),
            button: linkView(page.recognition?.button),
          }
        : null,
    cta: {
      heading: text(page.cta?.heading),
      text: text(page.cta?.text),
      button: linkView(page.cta?.button),
    },
    nav: [
      cases.length > 0 ? sectionFor('cases', casesSection) : null,
      items.length > 0 ? sectionFor('explore', explorerSection) : null,
      documents.length > 0 ? sectionFor('documents', documentsSection) : null,
      chart.years.length > 0 ? sectionFor('years', growthSection) : null,
    ].filter((entry): entry is { id: string; label: string } => entry !== null),
  }
}

const cachedProjectsPage = unstable_cache(() => loadProjectsPage(false), ['page-projects'], {
  tags: PROJECT_TAGS,
})

export const getProjectsPage = (draft = false): Promise<ProjectsPageData> =>
  draft ? loadProjectsPage(true) : cachedProjectsPage()

// ---- one project -----------------------------------------------------------------------------------

async function loadProject(slug: string, draft: boolean): Promise<ProjectDetailData | null> {
  const core = await loadCore(draft)
  const { payload, read, published, businesses, order, businessNames, items } = core
  const allowUnclear = unclearedAllowed(draft)
  const show = (value: unknown, where: string): MediaView | null => {
    const view = mediaView(value)
    return mayShow(view, allowUnclear, where) ? view : null
  }

  const found = await payload.find({
    collection: 'projects',
    ...read,
    depth: 2,
    limit: 1,
    pagination: false,
    where: { and: [{ slug: { equals: slug } }, published] },
  })
  const doc = found.docs[0]
  if (!doc) return null

  const item = items.find((i) => i.id === doc.id)
  const keys = item?.businessKeys ?? []
  const businessViews = keys
    .map((key) => businesses.find((b) => b.kind === key))
    .filter((b): b is BusinessView => Boolean(b))
  if (businessViews.length === 0) return null

  const [documentDocs, caseDocs] = await Promise.all([
    payload.find({
      collection: 'documents',
      ...read,
      depth: 0,
      limit: 50,
      pagination: false,
      sort: 'title',
      where: { and: [shownDocuments(draft), { project: { equals: doc.id } }] },
    }),
    payload.find({
      collection: 'case-studies',
      ...read,
      depth: 0,
      limit: 1,
      pagination: false,
      sort: 'order',
      where: { and: [{ relatedProject: { equals: doc.id } }, published] },
    }),
  ])

  const sectorKey = item?.sector ?? ''
  const sectorLabel = SECTOR_LABELS.get(sectorKey)
  const caseDoc = caseDocs.docs[0]
  return {
    id: doc.id,
    slug,
    title: doc.title,
    seo: seoView(doc.meta),
    businesses: businessViews,
    flagship: Boolean(doc.flagship),
    client: text(doc.client),
    place: text(doc.place),
    regions: (item?.regions ?? []).map((key) => ({ key, label: REGION_LABELS.get(key) ?? key })),
    yearText: item ? item.yearLabel || (item.year === null ? '' : String(item.year)) : '',
    sector: sectorLabel ? { key: sectorKey, label: sectorLabel } : null,
    scope: (doc.scope as DefaultTypedEditorState | null | undefined) ?? null,
    figure: figureText(doc.figure),
    sites: list((doc.sites ?? []).map((s) => ({ text: s.name }))),
    photos: (doc.photos ?? [])
      .map((row) => {
        const media = show(row.photo, `project ${doc.title}`)
        return media ? { media, caption: text(row.caption) } : null
      })
      .filter((p): p is { media: MediaView; caption: string } => p !== null),
    documents: documentDocs.docs.map((d) =>
      documentView(d as unknown as DocRow, core.projectsById),
    ),
    caseStudy: caseDoc
      ? { slug: caseDoc.slug ?? '', title: caseDoc.title, tabLabel: caseDoc.tabLabel }
      : null,
    others: item ? relatedProjects(items, item) : [],
    labels: {
      sectorLabels: Object.fromEntries(PROJECT_SECTORS.map((s) => [s.value, s.label])),
      businessNames,
    },
    explorerLinks: [
      ...(sectorLabel
        ? [
            {
              label: `More ${sectorLabel.toLowerCase()} projects`,
              href: explorerHref({ sector: [sectorKey] }),
            },
          ]
        : []),
      ...businessViews.map((b) => ({
        label: `All ${b.shortName} projects`,
        href: explorerHref({ biz: [b.kind] }),
      })),
    ],
  }
  void order
}

export const getProject = (slug: string, draft = false): Promise<ProjectDetailData | null> =>
  draft
    ? loadProject(slug, true)
    : unstable_cache(() => loadProject(slug, false), ['page-project', slug], {
        tags: [...PROJECT_TAGS, `projects_${slug}`],
      })()

// ---- one case study --------------------------------------------------------------------------------

async function loadCase(slug: string, draft: boolean): Promise<CaseDetailData | null> {
  const payload = await getPayload({ config })
  const read = { draft, overrideAccess: draft } as const
  const published: Where = draft ? {} : { _status: { equals: 'published' } }
  const allowUnclear = unclearedAllowed(draft)
  const show = (value: unknown, where: string): MediaView | null => {
    const view = mediaView(value)
    return mayShow(view, allowUnclear, where) ? view : null
  }
  const all = await payload.find({
    collection: 'case-studies',
    ...read,
    depth: 2,
    limit: 50,
    pagination: false,
    sort: 'order',
    where: published,
  })
  const index = all.docs.findIndex((doc) => doc.slug === slug)
  const doc = all.docs[index]
  if (!doc) return null

  const summary = caseSummary(doc as unknown as Record<string, unknown>, show, [])
  const related = populated<{ slug?: string | null; title: string; _status?: string }>(
    doc.relatedProject,
  )
  const business = businessView(doc.business)
  const others = all.docs.filter((d) => d.slug !== slug)
  const link = (d: (typeof all.docs)[number] | undefined) =>
    d ? { slug: d.slug ?? '', title: d.title, tabLabel: d.tabLabel } : null
  const next = all.docs[(index + 1) % all.docs.length]
  const previous = all.docs[(index - 1 + all.docs.length) % all.docs.length]

  return {
    ...summary,
    seo: seoView(doc.meta),
    stages: (doc.stages ?? []).map((s) => ({ label: text(s.label), text: text(s.text) })),
    project:
      related?.slug && (draft || related._status === 'published' || related._status === undefined)
        ? { slug: related.slug, title: related.title }
        : null,
    business: business
      ? { name: business.name, href: business.href, logoOnDark: business.logoOnDark }
      : null,
    previous: others.length > 0 ? link(previous) : null,
    next: others.length > 0 ? link(next) : null,
  }
}

export const getCaseStudy = (slug: string, draft = false): Promise<CaseDetailData | null> =>
  draft
    ? loadCase(slug, true)
    : unstable_cache(() => loadCase(slug, false), ['page-case', slug], {
        tags: [...PROJECT_TAGS, `case-studies_${slug}`],
      })()

// ---- slugs for static generation ---------------------------------------------------------------------

/** Published slugs, for `generateStaticParams`. An unreachable or empty database gives no pages, never a failed build. */
export async function getPublishedSlugs(
  collection: 'projects' | 'case-studies',
): Promise<string[]> {
  try {
    const payload = await getPayload({ config })
    const found = await payload.find({
      collection,
      depth: 0,
      limit: 2000,
      pagination: false,
      where: { _status: { equals: 'published' } },
      select: { slug: true },
    })
    return found.docs.map((d) => d.slug).filter((s): s is string => Boolean(s))
  } catch {
    return []
  }
}
