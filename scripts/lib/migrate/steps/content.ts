/**
 * Steps 2: projects (with the duplicate hydropower plants merged), documents (metadata only),
 * case studies, recognitions and FAQs.
 */
import { PROJECT_REGIONS, PROJECT_SECTORS } from '@/collections/Projects'

import {
  CASE_FACT_LABELS,
  CASE_FILTERS,
  CASE_PROJECTS,
  CASE_TILES,
  DOCUMENT_PROJECTS,
  FEATURED_PROJECTS,
} from '../../../data/documents'
import type { Migration } from '../context'
import { copy as copyData, kindOf, raw, type Kind } from '../data'
import { splitFigure } from '../figures'
import { normaliseText } from '../normalise'
import { lexicalFromParagraphs } from '../richtext'
import { ISSUER_OF } from '../tuples'
import { mediaId, slugOf } from './reference'

type RawProject = {
  b: string
  t: string
  c?: string
  p?: string
  r: string[]
  y?: number | null
  yl?: string
  s: string
  d?: string
  f?: [string, string]
  k?: number
  l?: string[]
}

export type ProjectDraft = {
  title: string
  businesses: Kind[]
  client?: string
  place?: string
  regions: string[]
  year?: number
  yearLabel?: string
  sector: string
  scope?: string
  figure?: [string, string]
  flagship: boolean
  sites: string[]
}

const REGION_VALUES = new Set(PROJECT_REGIONS.map((r) => r.value))
const SECTOR_VALUES = new Set(PROJECT_SECTORS.map((s) => s.value))

/** The prototype's region `om` is Oman; the business key `om` is O&M, so the CMS says `oman`. */
const regionOf = (code: string) => (code === 'om' ? 'oman' : code)
const sectorOf = (label: string) => label.toLowerCase().replaceAll(' ', '-')

export const projectKey = (title: string) => slugOf(normaliseText(title).value)

export function projectsFromPrototype(): ProjectDraft[] {
  const direct = raw<RawProject[]>('projects', 'P').map((p): ProjectDraft => ({
    title: p.t,
    businesses: [kindOf(p.b) as Kind],
    client: p.c || undefined,
    place: p.p || undefined,
    regions: p.r.map(regionOf),
    year: p.y ?? undefined,
    yearLabel: p.yl || undefined,
    sector: p.s,
    scope: p.d || undefined,
    figure: p.f,
    flagship: p.k === 1,
    sites: p.l ?? [],
  }))
  const mep = raw<unknown[][]>('projects', 'MEP').map((row): ProjectDraft => {
    const [title, client, place, region, year, yearLabel, sector, scope, value, label, flagship] =
      row as [
        string,
        string,
        string,
        string,
        number | null,
        string,
        string,
        string,
        string,
        string,
        number?,
      ]
    return {
      title,
      businesses: ['mep'],
      client: client || undefined,
      place: place || undefined,
      regions: [regionOf(region)],
      year: year ?? undefined,
      yearLabel: yearLabel || undefined,
      sector,
      scope: scope || undefined,
      figure: value ? [value, label] : undefined,
      flagship: flagship === 1,
      sites: [],
    }
  })

  // D10: a plant that appears under Energy and MEP is one record with both business tags.
  const byKey = new Map<string, ProjectDraft>()
  const merged: ProjectDraft[] = []
  for (const draft of [...direct, ...mep]) {
    const key = projectKey(draft.title)
    const first = byKey.get(key)
    if (!first) {
      byKey.set(key, draft)
      merged.push(draft)
      continue
    }
    first.businesses = [...new Set([...first.businesses, ...draft.businesses])]
    for (const field of ['client', 'place', 'yearLabel', 'scope', 'figure', 'year'] as const) {
      if (first[field] === undefined && draft[field] !== undefined)
        (first as Record<string, unknown>)[field] = draft[field]
    }
    first.flagship = first.flagship || draft.flagship
  }
  return merged
}

export async function importProjects(m: Migration): Promise<void> {
  const drafts = projectsFromPrototype()
  const total = raw<unknown[]>('projects', 'P').length + raw<unknown[]>('projects', 'MEP').length
  m.omit(
    'Projects',
    `${total - drafts.length} duplicate rows`,
    `Gabral Kalam, Daral Khwar and Karora Hydropower Plants appear under Energy and MEP; each is one record with two business tags (decision D10). ${total} rows became ${drafts.length} projects.`,
  )

  const featured = new Map(
    FEATURED_PROJECTS.map((title, index) => [
      projectKey(title),
      raw<Record<string, unknown>[]>('index', 'FEAT')[index] as Record<string, unknown>,
    ]),
  )
  const photoFor = (key: string): string | null =>
    ({
      'peshawar-brt-generators-dewatering-pumps-and-fuel-supply': 'brt-generators.jpg',
      'king-khalid-international-airport-pumping-stations': 'kkia-riyadh-aerial.jpg',
      'matiltan-hydropower-plant': 'mataltan-hydro.jpg',
    })[key] ?? null

  const seen = new Set<string>()
  for (const draft of drafts) {
    const key = projectKey(draft.title)
    if (seen.has(key)) throw new Error(`Two projects share the slug "${key}"`)
    seen.add(key)
    for (const region of draft.regions) {
      if (!REGION_VALUES.has(region)) throw new Error(`${draft.title}: unknown region "${region}"`)
    }
    const sector = sectorOf(draft.sector)
    if (!SECTOR_VALUES.has(sector))
      throw new Error(`${draft.title}: unknown sector "${draft.sector}"`)

    const figure = draft.figure ? splitFigure(draft.figure[0], draft.figure[1]) : null
    if (draft.figure && !figure) {
      m.omit(
        'Projects',
        `${draft.title}: figure "${draft.figure[0]}"`,
        `"${draft.figure[0]}" is not a number, and the headline figure holds digits only.`,
      )
    }
    const feat = featured.get(key)
    const photo = photoFor(key)
    const homeCard = feat
      ? {
          order: FEATURED_PROJECTS.findIndex((title) => projectKey(title) === key) + 1,
          kicker: feat.k,
          title: feat.t,
          text: feat.p,
          ...(feat.stat
            ? { bigStat: { value: (feat.stat as string[])[0], label: (feat.stat as string[])[1] } }
            : {}),
          facts: ((feat.n as string[][]) ?? []).map(([value, label]) => ({ value, label })),
        }
      : undefined

    await m.upsert({
      collection: 'projects',
      key,
      where: { slug: { equals: key } },
      label: draft.title,
      data: {
        title: draft.title,
        slug: key,
        generateSlug: false,
        businesses: draft.businesses.map((kind) => m.id('businesses', kind)),
        ...(draft.client ? { client: draft.client } : {}),
        ...(draft.place ? { place: draft.place } : {}),
        regions: draft.regions,
        ...(draft.year !== undefined ? { year: draft.year } : {}),
        ...(draft.yearLabel ? { yearLabel: draft.yearLabel } : {}),
        sector,
        ...(draft.scope ? { scope: lexicalFromParagraphs([draft.scope]) } : {}),
        ...(figure ? { figure } : {}),
        flagship: draft.flagship,
        featuredOnHome: Boolean(feat),
        programme: draft.sites.length > 0,
        sites: draft.sites.map((name) => ({ name })),
        photos: photo ? [{ photo: mediaId(m, photo) }] : [],
        ...(homeCard ? { homeCard } : {}),
      },
    })
  }
  m.flag(
    'Projects',
    'Hospital in Turbat',
    "The prototype title is generic. CEMS to give the hospital's name.",
  )
  m.flag(
    'Projects',
    'Saif Star Tower',
    'The prototype lists the region as "across Pakistan" (multi). CEMS to give the real place; the tower is in Bahria Town and is a rendering.',
  )
  m.flag(
    'Projects',
    'Home card: Engineering for nine hydropower plants',
    'No single project covers it, so the card is attached to Matiltan Hydropower Plant (its photo). CEMS may want a programme record.',
  )
  const noYear = drafts.filter((d) => d.year === undefined).length
  const noClient = drafts.filter((d) => !d.client).length
  m.flag(
    'Projects',
    `${noYear} projects without a year, ${noClient} without a client`,
    'Fields are optional (decision D9); CEMS to fill in over time (plan README section 5, item 5).',
  )
}

export async function importDocuments(m: Migration): Promise<void> {
  const issuerMonth = (line: string) => {
    const found = /Issued by (.+?) · ([A-Za-z]+) (\d{4})/.exec(line)
    if (!found) throw new Error(`Cannot read the issue line "${line}"`)
    const [, issuer = '', month = '', year = ''] = found
    const index = new Date(`${month} 1, 2000`).getMonth()
    if (Number.isNaN(index)) throw new Error(`Unknown month in "${line}"`)
    return { issuer, date: new Date(Date.UTC(Number(year), index, 1)).toISOString() }
  }
  const TYPES: Record<string, string> = {
    'Work order': 'work-order',
    'Task order': 'task-order',
    Certificate: 'certificate',
  }

  for (const row of raw<string[][]>('projects', 'DOCS')) {
    const [name = '', subtitle = '', issued = '', file = '', typeLabel = ''] = row
    const link = DOCUMENT_PROJECTS[file]
    if (!link) throw new Error(`No project is listed for document ${file}`)
    const type = TYPES[typeLabel]
    if (!type) throw new Error(`Unknown document type "${typeLabel}"`)
    const { issuer, date } = issuerMonth(issued)
    const title = `${normaliseText(subtitle).value}: ${name}`
    await m.upsert({
      collection: 'documents',
      key: file,
      // Never published here: a reviewer has to attach the redacted PDF and tick the check first.
      forceDraft: true,
      // The key is the file's own name in the prototype, kept as a private note on the record.
      where: { title: { equals: normaliseText(title).value } },
      label: title,
      data: {
        title,
        project: m.id('projects', projectKey(link.project)),
        type,
        issuer,
        issuedMonth: date,
        pageCount: link.pages,
        redactionChecked: false,
        internalNotes: `Prototype file: scan awaiting redaction (${link.pages} ${link.pages === 1 ? 'page' : 'pages'}). Do not attach the original; see docs/redaction-checklist.md.`,
      },
    })
  }
  m.omit(
    'Documents',
    'The 11 PDF files',
    'Not uploaded: scanned work orders hold contract details, names and signatures until a named reviewer redacts and checks them.',
  )
  m.flag(
    'Documents',
    'UNHCR task order numbers',
    'The numbers 2025-001, 002 and 003 are contract reference numbers. Titles and notes say "task order" without them until CEMS decides.',
  )
}

export async function importCaseStudies(m: Migration): Promise<void> {
  const cases = raw<Record<string, unknown>[]>('projects', 'CASES')
  for (const [index, c] of cases.entries()) {
    const tab = c.tab as string
    const labels = CASE_FACT_LABELS[tab]
    if (!labels) throw new Error(`No fact labels for case study "${tab}"`)
    const meta = c.meta as string[]
    const title = c.t as string
    const key = slugOf(normaliseText(title).value)
    const related = CASE_PROJECTS[tab]
    await m.upsert({
      collection: 'case-studies',
      key,
      where: { slug: { equals: key } },
      label: title,
      data: {
        title,
        slug: key,
        generateSlug: false,
        business: m.id('businesses', kindOf(c.b as string) as Kind),
        tabLabel: tab,
        ...(c.img ? { image: mediaId(m, (c.img as string).replace(/^assets\//, '')) } : {}),
        facts: meta.map((value, i) => ({ label: labels[i], value: value.replace(/^With /, '') })),
        intro: lexicalFromParagraphs([c.q as string]),
        figures: (c.nums as string[][])
          .map(([value, label]) => splitFigure(value as string, label))
          .filter(Boolean),
        stages: (c.st as string[][]).map(([label, text]) => ({ label, text })),
        ...(related ? { relatedProject: m.id('projects', projectKey(related)) } : {}),
        projectFilter: (CASE_FILTERS[tab] ?? []).map((kind) => m.id('businesses', kind as Kind)),
        tiles: CASE_TILES[tab] ?? [],
        order: (index + 1) * 10,
      },
    })
  }
  m.flag('Case studies', 'Hydropower', 'Not linked to a single project: it covers nine plants.')
}

const MONTHS = [
  'january',
  'february',
  'march',
  'april',
  'may',
  'june',
  'july',
  'august',
  'september',
  'october',
  'november',
  'december',
]

/** "August 2024" is August; "2023–24" and "Project 2021" are the first year, January. */
export function sortDateOf(period: string): string {
  const month = MONTHS.findIndex((name) => period.toLowerCase().includes(name))
  const year = /\d{4}/.exec(period)?.[0]
  if (!year) throw new Error(`No year in "${period}"`)
  return new Date(Date.UTC(Number(year), Math.max(month, 0), 1)).toISOString()
}

export async function importRecognitions(m: Migration): Promise<void> {
  const rows = raw<
    { g: string; w: string; t: string; y: string; img: string; alt: string; d: string }[]
  >('index', 'REC')
  for (const [index, r] of rows.entries()) {
    if (!ISSUER_OF[r.g]) throw new Error(`Unknown issuer code "${r.g}"`)
    await m.upsert({
      collection: 'recognitions',
      key: slugOf(r.t),
      where: { title: { equals: r.t } },
      label: r.t,
      data: {
        issuer: m.id('issuers', r.g),
        title: r.t,
        period: r.y,
        sortDate: sortDateOf(r.y),
        image: mediaId(m, r.img.replace(/^assets\//, '')),
        description: r.d,
        order: (index + 1) * 10,
      },
    })
  }
}

export async function importFaqs(m: Migration): Promise<void> {
  const { faqQuestions, faqAnswersHtml } = copyData().contact?.selectors as {
    faqQuestions: string[]
    faqAnswersHtml: string[]
  }
  if (faqQuestions.length !== faqAnswersHtml.length)
    throw new Error('FAQ questions and answers differ in number')
  for (const [index, question] of faqQuestions.entries()) {
    await m.upsert({
      collection: 'faqs',
      key: slugOf(question),
      where: { question: { equals: question } },
      label: question,
      data: {
        question,
        answer: lexicalFromParagraphs([faqAnswersHtml[index] as string]),
        page: 'contact',
        order: (index + 1) * 10,
      },
    })
  }
}
